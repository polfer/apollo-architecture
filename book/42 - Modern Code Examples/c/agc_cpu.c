/*
 * Educational Block II AGC CPU & Memory Architecture Model (C11).
 *
 * EPISTEMIC NOTICE (`explanatory-model`):
 * See `agc_cpu.h` for scope and limitations relative to physical Block II
 * hardware and `yaAGC`.
 */

#include "agc_cpu.h"

#include <string.h>

void agc_cpu_init(agc_cpu_t *cpu) {
    memset(cpu, 0, sizeof(*cpu));
    cpu->reg_z = 04000u; /* Default fixed-fixed start address (octal 4000) */
    cpu->allow_interrupt = true;
}

uint16_t agc_sign_extend_15_to_16(uint16_t word15) {
    uint16_t w = (uint16_t)(word15 & AGC_MASK_15);
    if (w & AGC_SIGN_15) {
        return (uint16_t)(w | AGC_SIGN_16);
    }
    return w;
}

uint16_t agc_overflow_correct_16_to_15(uint16_t word16) {
    uint16_t s2 = (uint16_t)((word16 >> 15) & 1u);
    return (uint16_t)(((s2 << 14) | (word16 & AGC_MASK_14)) & AGC_MASK_15);
}

int agc_detect_overflow_16(uint16_t word16) {
    uint16_t s2 = (uint16_t)((word16 >> 15) & 1u);
    uint16_t s1 = (uint16_t)((word16 >> 14) & 1u);
    if (s2 == 0u && s1 == 1u) {
        return 1;
    }
    if (s2 == 1u && s1 == 0u) {
        return -1;
    }
    return 0;
}

uint16_t agc_add_16(uint16_t a16, uint16_t b16) {
    uint32_t sum = (uint32_t)(a16 & AGC_MASK_16) + (uint32_t)(b16 & AGC_MASK_16);
    uint32_t carry = (sum >> 16) & 1u;
    uint32_t folded = (sum & AGC_MASK_16) + carry;
    return (uint16_t)(folded & AGC_MASK_16);
}

uint16_t agc_encode_15(int32_t value) {
    if (value >= 0) {
        return (uint16_t)((uint32_t)value & AGC_MASK_14);
    }
    uint32_t mag = (uint32_t)(-value) & AGC_MASK_14;
    return (uint16_t)((mag ^ AGC_MASK_15) & AGC_MASK_15);
}

int32_t agc_decode_15(uint16_t word15) {
    uint16_t w = (uint16_t)(word15 & AGC_MASK_15);
    if (w & AGC_SIGN_15) {
        return -(int32_t)((w ^ AGC_MASK_15) & AGC_MASK_14);
    }
    return (int32_t)(w & AGC_MASK_14);
}

int32_t agc_decode_16(uint16_t word16) {
    uint16_t w = (uint16_t)(word16 & AGC_MASK_16);
    if (w & AGC_SIGN_16) {
        return -(int32_t)((w ^ AGC_MASK_16) & AGC_MASK_15);
    }
    return (int32_t)(w & AGC_MASK_15);
}

static void sync_bb_from_eb_fb(agc_cpu_t *cpu) {
    uint16_t eb_low3 = (uint16_t)((cpu->reg_eb >> 8) & 07u);
    uint16_t fb_hi5 = (uint16_t)(cpu->reg_fb & 076000u);
    cpu->reg_bb = (uint16_t)((fb_hi5 | eb_low3) & AGC_MASK_15);
}

static void sync_eb_fb_from_bb(agc_cpu_t *cpu) {
    uint16_t eb_low3 = (uint16_t)(cpu->reg_bb & 07u);
    cpu->reg_eb = (uint16_t)((eb_low3 << 8) & 003400u);
    cpu->reg_fb = (uint16_t)(cpu->reg_bb & 076000u);
}

uint16_t agc_effective_fixed_bank(const agc_cpu_t *cpu) {
    uint16_t fb = (uint16_t)((cpu->reg_fb >> 10) & 037u);
    if ((fb & 030u) == 030u && (cpu->io_channels[AGC_CHAN_SUPERBNK] & AGC_SUPERBANK_BIT) != 0u) {
        fb = (uint16_t)(fb + 010u);
    }
    if (fb >= AGC_FIXED_BANKS) {
        fb = (uint16_t)(fb % AGC_FIXED_BANKS);
    }
    return fb;
}

static uint16_t read_raw16(agc_cpu_t *cpu, uint16_t addr12) {
    addr12 &= AGC_MASK_12;
    cpu->reg_s = addr12;
    switch (addr12) {
        case AGC_REG_A:
            return cpu->reg_a & AGC_MASK_16;
        case AGC_REG_L:
            return cpu->reg_l & AGC_MASK_16;
        case AGC_REG_Q:
            return cpu->reg_q & AGC_MASK_16;
        case AGC_REG_EB:
            return agc_sign_extend_15_to_16(cpu->reg_eb);
        case AGC_REG_FB:
            return agc_sign_extend_15_to_16(cpu->reg_fb);
        case AGC_REG_Z:
            return agc_sign_extend_15_to_16(cpu->reg_z);
        case AGC_REG_BB:
            return agc_sign_extend_15_to_16(cpu->reg_bb);
        case AGC_REG_ZERO:
            return AGC_POS_ZERO;
        default:
            break;
    }

    if (addr12 < 01400u) {
        uint16_t bank = (uint16_t)(addr12 >> 8);
        return agc_sign_extend_15_to_16(cpu->erasable[bank][addr12 & 0377u]);
    }
    if (addr12 < 02000u) {
        uint16_t ebank = (uint16_t)((cpu->reg_eb >> 8) & 07u);
        return agc_sign_extend_15_to_16(cpu->erasable[ebank][addr12 & 0377u]);
    }
    if (addr12 < 04000u) {
        uint16_t fbank = agc_effective_fixed_bank(cpu);
        return agc_sign_extend_15_to_16(cpu->fixed[fbank][addr12 & 01777u]);
    }
    if (addr12 < 06000u) {
        return agc_sign_extend_15_to_16(cpu->fixed[2][addr12 & 01777u]);
    }
    return agc_sign_extend_15_to_16(cpu->fixed[3][addr12 & 01777u]);
}

uint16_t agc_read_mem12(agc_cpu_t *cpu, uint16_t addr12) {
    return (uint16_t)(read_raw16(cpu, addr12) & AGC_MASK_15);
}

static void write_raw16(agc_cpu_t *cpu, uint16_t addr12, uint16_t val16) {
    addr12 &= AGC_MASK_12;
    cpu->reg_s = addr12;
    uint16_t val15 = agc_overflow_correct_16_to_15(val16);

    switch (addr12) {
        case AGC_REG_A:
            cpu->reg_a = (uint16_t)(val16 & AGC_MASK_16);
            return;
        case AGC_REG_L:
            cpu->reg_l = (uint16_t)(val16 & AGC_MASK_16);
            return;
        case AGC_REG_Q:
            cpu->reg_q = (uint16_t)(val16 & AGC_MASK_16);
            return;
        case AGC_REG_EB:
            cpu->reg_eb = (uint16_t)(val15 & 003400u);
            sync_bb_from_eb_fb(cpu);
            return;
        case AGC_REG_FB:
            cpu->reg_fb = (uint16_t)(val15 & 076000u);
            sync_bb_from_eb_fb(cpu);
            return;
        case AGC_REG_Z:
            cpu->reg_z = (uint16_t)(val15 & AGC_MASK_12);
            return;
        case AGC_REG_BB:
            cpu->reg_bb = (uint16_t)(val15 & 076007u);
            sync_eb_fb_from_bb(cpu);
            return;
        case AGC_REG_ZERO:
            return;
        default:
            break;
    }

    if (addr12 < 01400u) {
        uint16_t bank = (uint16_t)(addr12 >> 8);
        cpu->erasable[bank][addr12 & 0377u] = val15;
    } else if (addr12 < 02000u) {
        uint16_t ebank = (uint16_t)((cpu->reg_eb >> 8) & 07u);
        cpu->erasable[ebank][addr12 & 0377u] = val15;
    }
    /* Writes to fixed memory (>= 02000) are hardware no-ops on core rope. */
}

void agc_write_mem12(agc_cpu_t *cpu, uint16_t addr12, uint16_t val15) {
    write_raw16(cpu, addr12, agc_sign_extend_15_to_16(val15));
}

bool agc_trigger_interrupt(agc_cpu_t *cpu, uint16_t vector_addr12) {
    /* Hardware inhibits interrupts during INHINT, EXTEND, INDEX, active ISR,
     * and while A holds un-corrected 16-bit overflow (since ARUPT is 15 bits). */
    if (!cpu->allow_interrupt || cpu->in_isr || cpu->extend ||
        cpu->index_val != 0u || agc_detect_overflow_16(cpu->reg_a) != 0) {
        return false;
    }
    cpu->erasable[0][AGC_REG_ARUPT] = agc_overflow_correct_16_to_15(cpu->reg_a);
    cpu->erasable[0][AGC_REG_LRUPT] = agc_overflow_correct_16_to_15(cpu->reg_l);
    cpu->erasable[0][AGC_REG_QRUPT] = agc_overflow_correct_16_to_15(cpu->reg_q);
    cpu->erasable[0][AGC_REG_ZRUPT] = (uint16_t)(cpu->reg_z & AGC_MASK_12);
    cpu->erasable[0][AGC_REG_BBRUPT] = cpu->reg_bb;

    cpu->in_isr = true;
    cpu->allow_interrupt = false;
    cpu->reg_z = (uint16_t)(vector_addr12 & AGC_MASK_12);
    return true;
}

static uint16_t diminished_abs_15(uint16_t w15) {
    int32_t v = agc_decode_15(w15);
    int32_t mag = (v < 0) ? -v : v;
    if (mag > 0) {
        mag -= 1;
    }
    return agc_encode_15(mag);
}

static uint16_t odabs_16(uint16_t w16) {
    uint16_t mag = (uint16_t)(w16 & AGC_MASK_16);
    if (mag & AGC_SIGN_16) {
        mag = (uint16_t)((~mag) & AGC_MASK_16);
    }
    if (mag > 1u) {
        mag = (uint16_t)(mag - 1u);
    } else {
        mag = AGC_POS_ZERO;
    }
    return mag;
}

int agc_cpu_step(agc_cpu_t *cpu) {
    if (cpu->halted) {
        return 0;
    }

    uint16_t pc = (uint16_t)(cpu->reg_z & AGC_MASK_12);
    uint16_t raw_instr = agc_read_mem12(cpu, pc);
    cpu->reg_z = (uint16_t)((pc + 1u) & AGC_MASK_12);

    /* Apply pending INDEX modification (15-bit 1's complement addition) */
    uint16_t eff_instr = raw_instr;
    if (cpu->index_val != 0u) {
        uint16_t sum16 = agc_add_16(
            agc_sign_extend_15_to_16(raw_instr),
            agc_sign_extend_15_to_16(cpu->index_val)
        );
        eff_instr = agc_overflow_correct_16_to_15(sum16);
        cpu->index_val = 0u;
    }

    bool was_extend = cpu->extend;
    cpu->extend = false;

    uint16_t opcode3 = (uint16_t)((eff_instr >> 12) & 07u);
    uint16_t qcode = (uint16_t)((eff_instr >> 10) & 03u);
    uint16_t addr12 = (uint16_t)(eff_instr & AGC_MASK_12);
    uint16_t addr10 = (uint16_t)(eff_instr & 01777u);
    uint16_t addr9 = (uint16_t)(eff_instr & 0777u);

    cpu->cycle_count++;

    if (!was_extend) {
        switch (opcode3) {
            case 00: /* TC (and RELINT=TC 3, INHINT=TC 4, EXTEND=TC 6) */
                if (addr12 == 00003u) {
                    cpu->allow_interrupt = true;
                } else if (addr12 == 00004u) {
                    cpu->allow_interrupt = false;
                } else if (addr12 == 00006u) {
                    cpu->extend = true;
                } else {
                    if (addr12 != AGC_REG_Q) {
                        cpu->reg_q = agc_sign_extend_15_to_16(cpu->reg_z);
                    }
                    cpu->reg_z = addr12;
                }
                break;

            case 01:
                if (qcode == 00u) { /* CCS */
                    uint16_t op16 = read_raw16(cpu, addr10);
                    if (addr10 < 3u) { /* 16-bit central registers A, L, Q */
                        int ov = agc_detect_overflow_16(op16);
                        uint16_t op15 = agc_overflow_correct_16_to_15(op16);
                        cpu->reg_a = odabs_16(op16);
                        if (ov > 0) {
                            /* +0 offset */
                        } else if (ov < 0) {
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 2u) & AGC_MASK_12);
                        } else if (op15 == AGC_POS_ZERO) {
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 1u) & AGC_MASK_12);
                        } else if (op15 == AGC_NEG_ZERO) {
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 3u) & AGC_MASK_12);
                        } else if (op15 & AGC_SIGN_15) {
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 2u) & AGC_MASK_12);
                        }
                    } else {
                        uint16_t op15 = (uint16_t)(op16 & AGC_MASK_15);
                        cpu->reg_a = agc_sign_extend_15_to_16(diminished_abs_15(op15));
                        if (op15 == AGC_POS_ZERO) {
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 1u) & AGC_MASK_12);
                        } else if (op15 == AGC_NEG_ZERO) {
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 3u) & AGC_MASK_12);
                        } else if (op15 & AGC_SIGN_15) {
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 2u) & AGC_MASK_12);
                        }
                    }
                } else { /* TCF (quarter-codes 01, 02, 03) */
                    cpu->reg_z = addr12;
                }
                break;

            case 02: /* DAS=0, LXCH=1, INCR=2, ADS=3 */
                if (qcode == 01u) { /* LXCH */
                    if (addr10 == AGC_REG_ZERO) {
                        cpu->reg_l = 0u;
                    } else if (addr10 != AGC_REG_L) {
                        uint16_t tmp = read_raw16(cpu, addr10);
                        write_raw16(cpu, addr10, cpu->reg_l);
                        cpu->reg_l = tmp;
                    }
                } else if (qcode == 02u) { /* INCR */
                    uint16_t op16 = read_raw16(cpu, addr10);
                    write_raw16(cpu, addr10, agc_add_16(op16, 1u));
                } else if (qcode == 03u) { /* ADS */
                    uint16_t op16 = read_raw16(cpu, addr10);
                    uint16_t sum = agc_add_16(cpu->reg_a, op16);
                    cpu->reg_a = sum;
                    write_raw16(cpu, addr10, sum);
                }
                break;

            case 03: /* CA */
                cpu->reg_a = read_raw16(cpu, addr12);
                break;

            case 04: /* CS */
                cpu->reg_a = (uint16_t)((~read_raw16(cpu, addr12)) & AGC_MASK_16);
                break;

            case 05:
                if (qcode == 00u) { /* INDEX (and RESUME when K=017) */
                    if (addr10 == AGC_REG_BRUPT) {
                        cpu->reg_z = (uint16_t)(cpu->erasable[0][AGC_REG_ZRUPT] & AGC_MASK_12);
                        cpu->in_isr = false;
                        cpu->allow_interrupt = true;
                    } else {
                        cpu->index_val = (uint16_t)(read_raw16(cpu, addr10) & AGC_MASK_15);
                    }
                } else if (qcode == 01u) { /* DXCH */
                    uint16_t lo16 = read_raw16(cpu, addr10);
                    uint16_t hi16 = read_raw16(cpu, (uint16_t)(addr10 - 1u));
                    write_raw16(cpu, addr10, cpu->reg_l);
                    write_raw16(cpu, (uint16_t)(addr10 - 1u), cpu->reg_a);
                    cpu->reg_l = lo16;
                    cpu->reg_a = hi16;
                } else if (qcode == 02u) { /* TS */
                    int ov = agc_detect_overflow_16(cpu->reg_a);
                    if (addr10 == AGC_REG_A) { /* OVSK */
                        if (ov != 0) {
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 1u) & AGC_MASK_12);
                        }
                    } else {
                        write_raw16(cpu, addr10, cpu->reg_a);
                        if (ov > 0) {
                            cpu->reg_a = 000001u;
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 1u) & AGC_MASK_12);
                        } else if (ov < 0) {
                            cpu->reg_a = 0177776u;
                            cpu->reg_z = (uint16_t)((cpu->reg_z + 1u) & AGC_MASK_12);
                        }
                    }
                } else { /* XCH */
                    if (addr10 != AGC_REG_A) {
                        uint16_t old_mem = read_raw16(cpu, addr10);
                        write_raw16(cpu, addr10, cpu->reg_a);
                        cpu->reg_a = old_mem;
                    }
                }
                break;

            case 06: /* AD */
                cpu->reg_a = agc_add_16(cpu->reg_a, read_raw16(cpu, addr12));
                break;

            case 07: /* MASK */
                cpu->reg_a = (uint16_t)(cpu->reg_a & read_raw16(cpu, addr12));
                break;
        }
    } else {
        /* EXTENDed instructions */
        switch (opcode3) {
            case 00: { /* I/O channel instructions: subcode in bits 11..9 */
                uint16_t io_op = (uint16_t)((eff_instr >> 9) & 07u);
                uint16_t a15 = agc_overflow_correct_16_to_15(cpu->reg_a);
                if (io_op == 00u) { /* READ */
                    cpu->reg_a = agc_sign_extend_15_to_16(cpu->io_channels[addr9]);
                } else if (io_op == 01u) { /* WRITE */
                    cpu->io_channels[addr9] = a15;
                } else if (io_op == 02u) { /* RAND */
                    cpu->reg_a = agc_sign_extend_15_to_16((uint16_t)(a15 & cpu->io_channels[addr9]));
                } else if (io_op == 03u) { /* WAND */
                    uint16_t v = (uint16_t)(a15 & cpu->io_channels[addr9]);
                    cpu->io_channels[addr9] = v;
                    cpu->reg_a = agc_sign_extend_15_to_16(v);
                } else if (io_op == 04u) { /* ROR */
                    cpu->reg_a = agc_sign_extend_15_to_16((uint16_t)(a15 | cpu->io_channels[addr9]));
                } else if (io_op == 05u) { /* WOR */
                    uint16_t v = (uint16_t)(a15 | cpu->io_channels[addr9]);
                    cpu->io_channels[addr9] = v;
                    cpu->reg_a = agc_sign_extend_15_to_16(v);
                } else if (io_op == 06u) { /* RXOR */
                    cpu->reg_a = agc_sign_extend_15_to_16((uint16_t)(a15 ^ cpu->io_channels[addr9]));
                }
                break;
            }

            case 01:
                if (qcode == 00u) { /* DV: (A, L) / mem15 -> quotient in A, remainder in L */
                    int32_t hi = agc_decode_15(agc_overflow_correct_16_to_15(cpu->reg_a));
                    int32_t lo = agc_decode_15(agc_overflow_correct_16_to_15(cpu->reg_l));
                    int32_t dividend = (hi * (1 << 14)) + lo;
                    uint16_t div15 = agc_overflow_correct_16_to_15(read_raw16(cpu, addr10));
                    int32_t divisor = agc_decode_15(div15);
                    if (divisor != 0) {
                        int32_t quot = dividend / divisor;
                        int32_t rem = dividend % divisor;
                        cpu->reg_a = agc_sign_extend_15_to_16(agc_encode_15(quot));
                        if (rem == 0) {
                            cpu->reg_l = (dividend < 0) ? agc_sign_extend_15_to_16(AGC_NEG_ZERO) : 0u;
                        } else {
                            cpu->reg_l = agc_sign_extend_15_to_16(agc_encode_15(rem));
                        }
                    }
                } else { /* BZF */
                    if (cpu->reg_a == 0u || cpu->reg_a == AGC_MASK_16) {
                        cpu->reg_z = addr12;
                    }
                }
                break;

            case 05: /* Extended INDEX (or RESUME if addr12 == 017) */
                if (addr12 == AGC_REG_BRUPT) {
                    cpu->reg_z = (uint16_t)(cpu->erasable[0][AGC_REG_ZRUPT] & AGC_MASK_12);
                    cpu->in_isr = false;
                    cpu->allow_interrupt = true;
                } else {
                    cpu->index_val = (uint16_t)(read_raw16(cpu, addr12) & AGC_MASK_15);
                    cpu->extend = true;
                }
                break;

            case 06:
                if (qcode == 00u) { /* SU */
                    uint16_t neg_op16 = (uint16_t)((~read_raw16(cpu, addr10)) & AGC_MASK_16);
                    cpu->reg_a = agc_add_16(cpu->reg_a, neg_op16);
                } else { /* BZMF */
                    if (cpu->reg_a == 0u || (cpu->reg_a & AGC_SIGN_16) != 0u) {
                        cpu->reg_z = addr12;
                    }
                }
                break;

            case 07: { /* MP: 15-bit A * 15-bit mem -> 28-bit product in (A, L) */
                int32_t lhs = agc_decode_15(agc_overflow_correct_16_to_15(cpu->reg_a));
                int32_t rhs = agc_decode_15(agc_overflow_correct_16_to_15(read_raw16(cpu, addr12)));
                int32_t prod = lhs * rhs;
                bool neg = (prod < 0);
                uint32_t mag = (uint32_t)(neg ? -prod : prod);
                uint16_t hi14 = (uint16_t)((mag >> 14) & AGC_MASK_14);
                uint16_t lo14 = (uint16_t)(mag & AGC_MASK_14);
                if (prod == 0) {
                    cpu->reg_a = 0u;
                    cpu->reg_l = 0u;
                } else if (neg) {
                    cpu->reg_a = agc_sign_extend_15_to_16((uint16_t)((hi14 ^ AGC_MASK_15) & AGC_MASK_15));
                    cpu->reg_l = agc_sign_extend_15_to_16((uint16_t)((lo14 ^ AGC_MASK_15) & AGC_MASK_15));
                } else {
                    cpu->reg_a = agc_sign_extend_15_to_16(hi14);
                    cpu->reg_l = agc_sign_extend_15_to_16(lo14);
                }
                break;
            }

            default:
                break;
        }
    }

    return 1;
}
