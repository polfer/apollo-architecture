---
title: Ones Complement Arithmetic and End-Around Carry
aliases:
  - Ones Complement Arithmetic
  - End-Around Carry
tags:
  - apollo
  - arithmetic
  - ones-complement
  - end-around-carry
type: technical-note
chapter: 6
section: 06 - Arithmetic and Mathematics
systems:
  - AGC
status: verified
order: 2
prev: "[[Chapter 06 - Arithmetic and Mathematics]]"
next: "[[Positive Zero Negative Zero and Overflow]]"
sources:
  - REF-ISA-001
  - REF-HW-001
  - REF-HW-002
---

# One's Complement Arithmetic and End-Around Carry

**Navigation:** [[Table of Contents]] | [[Chapter 06 - Arithmetic and Mathematics]] | Prev: [[Chapter 06 - Arithmetic and Mathematics]] | Next: [[Positive Zero Negative Zero and Overflow]]
**Related:** [[Positive Zero Negative Zero and Overflow]] | [[CPU Central Registers ALU and Parity]] | [[End-Around Carry]] | [[Ones Complement Fixed-Point Arithmetic]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-HW-001]] | [[REF-HW-002]] | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

Nearly every modern computer represents signed integers in **two's complement**, where negation flips all bits and adds `1` ($\text{-}x = \overline{x} + 1$), yielding a single zero (`0x0000`) and an asymmetric range $[-2^{n-1},\ +2^{n-1}-1]$. By contrast, the Block II Apollo Guidance Computer (`AGC`) used **signed one's-complement arithmetic**, whereas the Lunar Module's backup `TRW MARCO 4418` Abort Guidance System (`AGS`) used **two's complement**! Why did MIT choose 1's complement—and how does its hardware adder work?

## Mathematical Definition (`15`-Bit Word)

In an $n$-bit one's-complement system ($n = 15$ in `AGC` memory, $n = 16$ inside registers `A`, `L`, `Q`), the most significant bit (`bit 15` in MIT numbering, `040000₈`) is the **sign bit** $s \in \{0, 1\}$, and the remaining $n-1 = 14$ bits encode magnitude:
- **Positive numbers ($s = 0$, `00000`–`37777₈`):** Value is $+M$, where $0 \le M \le 2^{14}-1 = 16{,}383$.
- **Negative numbers ($s = 1$, `40000`–`77777₈`):** Bitwise complement of $+M$, representing $-(2^{14}-1 - M)$ (equivalently, **modulo $2^{15}-1$**, since subtracting in 1's complement wraps modulo $2^{15}-1 = 32{,}767$!).
  - **`+16,383`** (`POSMAX`) = `011 111 111 111 111₂` = **`37777₈`**
  - **`+1`** = `000 000 000 000 001₂` = **`00001₈`**
  - **`+0`** = `000 000 000 000 000₂` = **`00000₈`**
  - **`-0`** = `111 111 111 111 111₂` = **`77777₈`**
  - **`-1`** = `111 111 111 111 110₂` = **`77776₈`**
  - **`-16,383`** (`NEGMAX`) = `100 000 000 000 000₂` = **`40000₈`**

## Why MIT Chose 1's Complement in 1962

Every gate inside the `AGC` cost mass, power, and reliability. One's complement delivered three concrete hardware economies (`R-393`, [[REF-HW-001]], [[REF-ISA-001]]):

1. **Zero-Cost Negation (`CS` / `COM`):** Negating any 15-bit number requires only **15 parallel inverters** ($\overline{x}$)—zero carry propagation! In two's complement, negating `x` requires an extra full addition (`~x + 1`), whereas `AGC` hardware negated operands in transit straight out of `G` (`CS` or `SU` simply gated $\overline{G}$ onto `X`!).
2. **Symmetric Dynamic Range (`[-16383, +16383]`):** There is no asymmetric "un-negatable" `INT_MIN` like `-32768` in 16-bit 2's complement (where `-INT_MIN` overflows back to `INT_MIN`). Every valid 1's-complement number has an exact additive inverse.
3. **Trivial Absolute Value & `CCS` (`DABS`):** Computing $|x|$ in `CCS` or `MP` is simply "if sign bit is 1, bitwise-invert all bits" (`if (x & 040000) x = ~x & 077777`), avoiding carry delays inside the `CCS` conditional test cycle!

*(Note: Hardware `CDU` gimbal angle counters still used 2's-complement counting `PCDU`/`MCDU` because an angle wraps cleanly through `360°` across a single zero without skipping `-0`!)*

## End-Around Carry (`EAC`) Explained

Because 1's complement works modulo $2^n - 1$ rather than $2^n$, whenever an $n$-bit binary addition produces a **carry-out ($C_{\text{out}} = 1$)** from the most significant bit ($2^n$), discarding $2^n$ is equivalent to subtracting $2^n$; to remain congruent modulo $2^n - 1$, you must **add $1$ back into the least significant bit ($2^n \equiv 1 \pmod{2^n - 1}$)**:

$$a +_{1\text{'s}} b = \begin{cases} a + b & \text{if } a + b < 2^n \\ (a + b - 2^n) + 1 & \text{if } a + b \ge 2^n \end{cases}$$

Look at `AddSP16` in `yaAGC/agc_engine.c` (lines 1142–1152, [[REF-HW-002]]), modeling the 16-bit `AGC` adder:
```c
int AddSP16(int Addend1, int Addend2) {
    int Sum = Addend1 + Addend2;
    if (Sum & 0200000) { // Carry-out from bit 16!
        Sum += 1;        // End-around carry into bit 1
        Sum &= 0177777;  // Keep 16-bit result
    }
    return Sum;
}
```

> [!EXAMPLE]
> **Worked Binary & Octal 1's-Complement Additions (Shown in `15`-Bit Memory Width, and `16`-Bit `A` Width):**
>
> **Example A (`+5` + `-2` = `+3`):**
> - `+5` in `16`-bit `A` (sign-extended): `000005₈` (`0 000 000 000 000 101₂`)
> - `-2` sign-extended to `16`-bit: `~000002₈ = 177775₈` (`1 111 111 111 111 101₂`)
> - Raw binary sum: `000005₈ + 177775₈ = 200002₈` (`carry-out` bit `0200000₈` is `1`!)
> - Apply **End-Around Carry**: `(200002₈ & 177777₈) + 1 = 000002₈ + 1 = 000003₈` (**`+3`**). Exact!
>
> **Example B (`-5` + `+2` = `-3`):**
> - `-5` sign-extended: `177772₈`
> - `+2` sign-extended: `000002₈`
> - Raw binary sum: `177772₈ + 000002₈ = 177774₈` (no carry-out from bit 16!).
> - Value of `177774₈` (bitwise NOT = `000003₈`): **`-3`**. Exact!
>
> **Example C (`-3` + `-4` = `-7`):**
> - `-3` (`177774₈`) + `-4` (`177773₈`) = `377767₈` (`carry-out` = `1`!)
> - End-Around Carry: `177767₈ + 1 = 177770₈`. Bitwise NOT of `177770₈` = `000007₈` → **`-7`**. Exact!

## Can End-Around Carry Oscillate or Overflow?
In `AddSP16`, notice `Sum` is at most $(2^{16}-1) + (2^{16}-1) = 2^{17} - 2$. Adding `+1` for End-Around Carry gives at most $2^{17} - 1$, so **adding the EAC `+1` can never trigger a *second* carry-out past bit 16!** Hardware simply looped `C_out` back into `CI` (`Carry-In`) inside the combinational adder tree during `T6`–`T7`.

Now, what happens with **two zeros** (`+0` and `-0`) and when two positive numbers exceed `+16,383`? That is the subject of our next note.

## Knowledge Graph Links

- **Related Notes:** [[Positive Zero Negative Zero and Overflow]] | [[CPU Central Registers ALU and Parity]] | [[End-Around Carry]] | [[Lab 01 - Ones Complement Arithmetic]]
- **Next Note:** [[Positive Zero Negative Zero and Overflow]]
