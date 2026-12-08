"""Educational model of Block II AGC 15-bit 1's complement and fixed-point arithmetic.

EPISTEMIC NOTICE (`explanatory-model`):
This module is a modern educational model written in Python 3.9+ (stdlib only).
It demonstrates the mathematical rules of the Block II Apollo Guidance Computer
(15-bit signed 1's complement words, 16-bit accumulator overflow bit, end-around
carry, double-precision encoding, binary-point fixed-point scaling, and odd parity)
without claiming electrical, cycle-accurate, or bit-for-bit hardware equivalence
to physical Block II AGC hardware or `yaAGC`.

Historical reference:
- Block II AGC memory words hold 15 data bits (bits 15..1 in MIT numbering,
  where bit 15 is the sign bit) plus 1 odd-parity bit (16 bits total in memory).
- Central registers A, L, Q are 16 bits internally to hold sign-extended overflow
  (bit 16 = S2, bit 15 = S1). On transfer to storage (`TS`), overflow occurs when
  S2 != S1; the stored 15-bit value takes S2 as sign and bits 14..1, while A
  becomes +1 (positive overflow) or -1 (negative overflow) and Z advances by 1.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Tuple

MASK_14 = 0o37777  # 14-bit magnitude mask (bits 14..1)
MASK_15 = 0o77777  # 15-bit word mask (bits 15..1)
MASK_16 = 0o177777  # 16-bit central register mask (bits 16..1)

SIGN_BIT_15 = 0o40000  # Bit 15 (1-based)
SIGN_BIT_16 = 0o100000  # Bit 16 (1-based, S2 in A/L/Q)

POS_ZERO_15 = 0o00000
NEG_ZERO_15 = 0o77777
POS_ZERO_16 = 0o000000
NEG_ZERO_16 = 0o177777

MAX_POS_15 = 0o37777  # +16383
MIN_NEG_15 = 0o40000  # -16383 in 1's complement


def mask15(word: int) -> int:
    """Mask an integer to 15 bits (0o00000..0o77777)."""
    return word & MASK_15


def mask16(word: int) -> int:
    """Mask an integer to 16 bits (0o000000..0o177777)."""
    return word & MASK_16


def encode_ones_complement_15(value: int, negative_zero: bool = False) -> int:
    """Encode a signed Python int in [-16383, +16383] into 15-bit 1's complement.

    Args:
        value: Integer in [-16383, 16383].
        negative_zero: When value == 0, return 0o77777 (-0) if True else 0o00000 (+0).
    """
    if value < -MAX_POS_15 or value > MAX_POS_15:
        raise ValueError(f"Value {value} out of 15-bit 1's complement range [-16383, 16383]")
    if value == 0:
        return NEG_ZERO_15 if negative_zero else POS_ZERO_15
    if value > 0:
        return value & MASK_15
    return ((-value) ^ MASK_15) & MASK_15


def decode_ones_complement_15(word: int) -> int:
    """Decode a 15-bit 1's complement word to a signed Python int.

    Both +0 (0o00000) and -0 (0o77777) decode numerically to 0.
    """
    w = mask15(word)
    if w & SIGN_BIT_15:
        return -((w ^ MASK_15) & MASK_14)
    return w & MASK_14


def is_negative_zero_15(word: int) -> bool:
    """Return True iff the 15-bit word is exact -0 (0o77777)."""
    return mask15(word) == NEG_ZERO_15


def is_positive_zero_15(word: int) -> bool:
    """Return True iff the 15-bit word is exact +0 (0o00000)."""
    return mask15(word) == POS_ZERO_15


def sign_extend_15_to_16(word15: int) -> int:
    """Sign-extend a 15-bit word into 16-bit internal A/L/Q representation.

    Bit 16 (S2) is set equal to bit 15 (S1) for normal in-range values.
    """
    w = mask15(word15)
    if w & SIGN_BIT_15:
        return w | SIGN_BIT_16
    return w


def decode_ones_complement_16(word16: int) -> int:
    """Decode a 16-bit internal AGC accumulator value to a signed Python int."""
    w = mask16(word16)
    if w & SIGN_BIT_16:
        return -((w ^ MASK_16) & MASK_15)
    return w & MASK_15


def complement_15(word15: int) -> int:
    """Bitwise 1's complement negation (`CS` / Clear and Subtract) on 15 bits."""
    return mask15(word15) ^ MASK_15


def complement_16(word16: int) -> int:
    """Bitwise 1's complement negation on 16 bits."""
    return mask16(word16) ^ MASK_16


def add_ones_complement_16(a16: int, b16: int) -> int:
    """Add two 16-bit 1's complement words using end-around carry (EAC).

    In 1's complement addition, any carry out of the MSB (bit 16) is wrapped
    around and added into the LSB (bit 1).
    """
    total = mask16(a16) + mask16(b16)
    carry = (total >> 16) & 1
    result = (total & MASK_16) + carry
    # A second carry cannot happen when adding two 16-bit values:
    # 0xFFFF + 0xFFFF = 0x1FFFE, and folding carry 1 gives 0xFFFE + 1 = 0xFFFF.
    return mask16(result)


def add_ones_complement_15(a15: int, b15: int) -> Tuple[int, int]:
    """Perform AGC `AD` (Add 15-bit memory word into 16-bit accumulator).

    Returns:
        (result16, overflow) where overflow is:
         0 if no 15-bit overflow,
        +1 if positive overflow (S2=0, S1=1),
        -1 if negative overflow (S2=1, S1=0).
    """
    res16 = add_ones_complement_16(sign_extend_15_to_16(a15), sign_extend_15_to_16(b15))
    return res16, detect_overflow_16(res16)


def subtract_ones_complement_15(a15: int, b15: int) -> Tuple[int, int]:
    """Perform AGC `SU` (Subtract 15-bit memory word from 15-bit accumulator).

    Implemented as adding the bitwise 1's complement of `b15`.
    """
    return add_ones_complement_15(a15, complement_15(b15))


def detect_overflow_16(word16: int) -> int:
    """Detect Block II 15-bit overflow from bits 16 (S2) and 15 (S1).

    Returns:
        +1 for positive overflow (S2=0, S1=1)
        -1 for negative overflow (S2=1, S1=0)
         0 when S2 == S1 (no overflow)
    """
    w = mask16(word16)
    s2 = (w >> 15) & 1
    s1 = (w >> 14) & 1
    if s2 == 0 and s1 == 1:
        return 1
    if s2 == 1 and s1 == 0:
        return -1
    return 0


def overflow_corrected_15(word16: int) -> int:
    """Extract the overflow-corrected 15-bit value stored by `TS` (Transfer to Storage).

    Block II rule: bit 15 of the stored memory word takes S2 (bit 16 of A),
    while bits 14..1 are taken from bits 14..1 of A.
    """
    w = mask16(word16)
    s2 = (w >> 15) & 1
    return ((s2 << 14) | (w & MASK_14)) & MASK_15


@dataclass(frozen=True)
class TSResult:
    """Result of executing `TS` (Transfer to Storage) on a 16-bit accumulator."""

    stored_word15: int
    next_a16: int
    overflow: int  # 0, +1, or -1
    skipped: bool


def transfer_to_storage(a16: int) -> TSResult:
    """Model the Block II `TS` instruction behavior on A and overflow skip.

    If no overflow (S2 == S1), A is unchanged (except stored 15-bit form) and no skip.
    If positive overflow (+1), stored word has S2=0 and bits 14..1; A becomes +1 and Z skips +1.
    If negative overflow (-1), stored word has S2=1 and bits 14..1; A becomes -1 (0o177776) and Z skips +1.
    """
    ov = detect_overflow_16(a16)
    stored = overflow_corrected_15(a16)
    if ov == 0:
        return TSResult(stored_word15=stored, next_a16=mask16(a16), overflow=0, skipped=False)
    if ov > 0:
        return TSResult(stored_word15=stored, next_a16=0o000001, overflow=1, skipped=True)
    return TSResult(stored_word15=stored, next_a16=0o177776, overflow=-1, skipped=True)


def odd_parity_bit(word15: int) -> int:
    """Compute the Block II AGC odd-parity bit for a 15-bit word.

    Memory stores 16 bits: 15 data bits + 1 parity bit such that the total
    number of 1-bits across all 16 bits is odd.
    """
    ones = bin(mask15(word15)).count("1")
    return 0 if (ones % 2 == 1) else 1


def verify_odd_parity(word15: int, parity_bit: int) -> bool:
    """Return True if (word15, parity_bit) satisfies Block II odd parity."""
    return ((bin(mask15(word15)).count("1") + (parity_bit & 1)) % 2) == 1


def encode_dp(value: int) -> Tuple[int, int]:
    """Encode a signed 28-bit magnitude integer into AGC double-precision (hi15, lo15).

    In AGC double-precision convention, both words carry the same sign bit (bit 15),
    and the 28-bit magnitude is split into upper 14 bits (hi) and lower 14 bits (lo).
    """
    max_dp = (1 << 28) - 1
    if value < -max_dp or value > max_dp:
        raise ValueError(f"Value {value} out of AGC DP range [-{max_dp}, {max_dp}]")
    if value == 0:
        return POS_ZERO_15, POS_ZERO_15
    neg = value < 0
    mag = -value if neg else value
    hi_mag = (mag >> 14) & MASK_14
    lo_mag = mag & MASK_14
    if neg:
        return (hi_mag ^ MASK_15) & MASK_15, (lo_mag ^ MASK_15) & MASK_15
    return hi_mag, lo_mag


def decode_dp(hi15: int, lo15: int) -> int:
    """Decode an AGC double-precision pair (hi15, lo15), supporting mixed signs.

    Evaluating each word as a signed 15-bit 1's complement integer and combining
    (hi * 2^14 + lo) matches AGC hardware/Interpreter DP semantics even during
    intermediate carries before sign-equalization.
    """
    return decode_ones_complement_15(hi15) * (1 << 14) + decode_ones_complement_15(lo15)


def float_to_fixed_sp(real_value: float, scale_exp: int) -> int:
    """Convert a real number to a 15-bit AGC word scaled at B^scale_exp (2^scale_exp).

    In MIT/AGC fixed-point notation, a quantity x scaled at B_n represents
    real_value = x_stored * 2^(scale_exp - 14), so full scale (2^14) corresponds
    to 2^scale_exp physical units.
    """
    scaled_int = int(round(real_value * (1 << 14) / (2.0 ** scale_exp)))
    if scaled_int < -MAX_POS_15 or scaled_int > MAX_POS_15:
        raise OverflowError(
            f"Real value {real_value} overflows SP scale B{scale_exp} "
            f"(scaled int {scaled_int} outside [-16383, 16383])"
        )
    return encode_ones_complement_15(scaled_int)


def fixed_sp_to_float(word15: int, scale_exp: int) -> float:
    """Convert a 15-bit AGC word scaled at B^scale_exp back to a Python float."""
    signed_val = decode_ones_complement_15(word15)
    return signed_val * (2.0 ** scale_exp) / float(1 << 14)


def float_to_fixed_dp(real_value: float, scale_exp: int) -> Tuple[int, int]:
    """Convert a real number to an AGC double-precision pair scaled at B^scale_exp.

    Full 28-bit magnitude corresponds to 2^scale_exp physical units:
    real_value = dp_int * 2^(scale_exp - 28).
    """
    scaled_int = int(round(real_value * (1 << 28) / (2.0 ** scale_exp)))
    max_dp = (1 << 28) - 1
    if scaled_int < -max_dp or scaled_int > max_dp:
        raise OverflowError(
            f"Real value {real_value} overflows DP scale B{scale_exp}"
        )
    return encode_dp(scaled_int)


def fixed_dp_to_float(hi15: int, lo15: int, scale_exp: int) -> float:
    """Convert an AGC double-precision pair scaled at B^scale_exp to float."""
    return decode_dp(hi15, lo15) * (2.0 ** scale_exp) / float(1 << 28)
