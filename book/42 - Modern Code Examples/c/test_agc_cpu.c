/*
 * Self-contained C11 assertion test suite for the Block II AGC CPU model.
 */

#include "agc_cpu.h"

#include <assert.h>
#include <stdio.h>

/* Instruction encoding helpers (15-bit Block II format) */
#define OP_TC(k12)     ((uint16_t)(000000u | ((k12) & 07777u)))
#define OP_CCS(k10)    ((uint16_t)(010000u | ((k10) & 01777u)))
#define OP_TCF(k12)    ((uint16_t)(010000u | ((k12) & 07777u))) /* k12 >= 02000 sets qcode != 0 */
#define OP_CA(k12)     ((uint16_t)(030000u | ((k12) & 07777u)))
#define OP_CS(k12)     ((uint16_t)(040000u | ((k12) & 07777u)))
#define OP_INDEX(k10)  ((uint16_t)(050000u | ((k10) & 01777u)))
#define OP_TS(k10)     ((uint16_t)(054000u | ((k10) & 01777u)))
#define OP_XCH(k10)    ((uint16_t)(056000u | ((k10) & 01777u)))
#define OP_AD(k12)     ((uint16_t)(060000u | ((k12) & 07777u)))
#define OP_MASK(k12)   ((uint16_t)(070000u | ((k12) & 07777u)))

#define OP_EXTEND      OP_TC(00006u)
#define OP_RELINT      OP_TC(00003u)
#define OP_INHINT      OP_TC(00004u)
#define OP_RESUME      OP_INDEX(AGC_REG_BRUPT)

/* Extended opcodes (preceded by OP_EXTEND) */
#define OP_WRITE(ch9)  ((uint16_t)(001000u | ((ch9) & 0777u)))
#define OP_DV(k10)     ((uint16_t)(010000u | ((k10) & 01777u)))
#define OP_BZF(k12)    ((uint16_t)(010000u | ((k12) & 07777u))) /* k12 >= 02000 sets qcode != 0 */
#define OP_SU(k10)     ((uint16_t)(060000u | ((k10) & 01777u)))
#define OP_MP(k12)     ((uint16_t)(070000u | ((k12) & 07777u)))

static void test_ones_complement_and_overflow(void) {
    agc_cpu_t cpu;
    agc_cpu_init(&cpu);

    /* Erasable constants at 0100..0103 */
    cpu.erasable[0][0100] = agc_encode_15(16383); /* MAX_POS */
    cpu.erasable[0][0101] = agc_encode_15(5);
    cpu.erasable[0][0102] = agc_encode_15(-3);

    /* Program at fixed-fixed 04000 */
    cpu.fixed[2][0000] = OP_CA(0100);   /* 04000: A = +16383 */
    cpu.fixed[2][0001] = OP_AD(0101);   /* 04001: A = +16388 (positive overflow!) */
    cpu.fixed[2][0002] = OP_TS(0110);   /* 04002: store overflow-corrected, A=+1, skip 04003 */
    cpu.fixed[2][0003] = OP_TCF(04020); /* skipped! */
    cpu.fixed[2][0004] = OP_AD(0102);   /* 04004: A = 1 + (-3) = -2 */
    cpu.fixed[2][0005] = OP_EXTEND;     /* 04005 */
    cpu.fixed[2][0006] = OP_SU(0101);   /* 04006: A = -2 - 5 = -7 */
    cpu.fixed[2][0007] = OP_TS(0111);   /* 04007: store -7 */

    cpu.reg_z = 04000u;
    for (int i = 0; i < 7; i++) {
        agc_cpu_step(&cpu);
    }

    assert(cpu.reg_z == 04010u);
    assert(agc_decode_15(cpu.erasable[0][0110]) == 4); /* 16388 - 16384 */
    assert(agc_decode_15(cpu.erasable[0][0111]) == -7);
}

static void test_ccs_mask_xch_mp_dv_bzf_index(void) {
    agc_cpu_t cpu;
    agc_cpu_init(&cpu);

    cpu.erasable[0][0100] = agc_encode_15(12);
    cpu.erasable[0][0101] = agc_encode_15(10);
    cpu.erasable[0][0102] = 000001u; /* INDEX offset = 1 */
    cpu.erasable[0][0103] = 000007u; /* MASK pattern */
    cpu.erasable[0][0104] = 000015u; /* 13 decimal */
    cpu.erasable[0][0105] = agc_encode_15(3);

    /* Multiply 12 * 10 = 120, divide by 3 -> Q=40, R=0; test CCS, INDEX, MASK, XCH, BZF */
    cpu.fixed[2][0000] = OP_CA(0100);   /* 04000: A = 12 */
    cpu.fixed[2][0001] = OP_EXTEND;
    cpu.fixed[2][0002] = OP_MP(0101);   /* 04002: (A, L) = 120 -> A=0, L=120 */
    cpu.fixed[2][0003] = OP_EXTEND;
    cpu.fixed[2][0004] = OP_DV(0105);   /* 04004: 120 / 3 -> A=40, L=0 */
    cpu.fixed[2][0005] = OP_XCH(0112);  /* 04005: mem[0112] = 40, A = 0 */
    cpu.fixed[2][0006] = OP_EXTEND;
    cpu.fixed[2][0007] = OP_BZF(04012); /* 04007: branch since A == 0 */
    cpu.fixed[2][0010] = OP_TCF(04030); /* not taken */
    cpu.fixed[2][0012] = OP_INDEX(0102);/* 04012: add 1 to next instr addr -> CA 0104 */
    cpu.fixed[2][0013] = OP_CA(0103);   /* effective CA 0104 (000015) */
    cpu.fixed[2][0014] = OP_MASK(0103); /* 015 & 007 = 005 */
    cpu.fixed[2][0015] = OP_CCS(0112);  /* 04015: mem[0112]=40 > +0 -> A=39, Z=04016 */
    cpu.fixed[2][0016] = OP_TS(0113);   /* 04016: mem[0113] = 39 */

    cpu.reg_z = 04000u;
    for (int i = 0; i < 11; i++) {
        agc_cpu_step(&cpu);
    }
    assert(agc_decode_16(cpu.reg_a) == 5); /* 015 & 007 = 005 */
    agc_cpu_step(&cpu); /* CCS 0112 -> A=39 */
    agc_cpu_step(&cpu); /* TS 0113 */

    assert(agc_decode_15(cpu.erasable[0][0112]) == 40);
    assert(agc_decode_15(cpu.erasable[0][0113]) == 39);
}

static void test_banking_superbank_and_interrupts(void) {
    agc_cpu_t cpu;
    agc_cpu_init(&cpu);

    /* Place distinct data in Erasable Bank 5 (01400..01777 window) and Superbank 41o (FB=31o + Superbank bit) */
    cpu.erasable[5][0010] = agc_encode_15(777);
    cpu.fixed[041][0020] = agc_encode_15(1234);

    /* Set EB = bank 5 (02400o), FB = bank 31o (031 << 10 = 062000o), Channel 7 bit 7 (0100o) */
    cpu.fixed[2][0000] = OP_CA(04050); /* 04000: load BB value */
    cpu.fixed[2][0001] = OP_TS(AGC_REG_BB);
    cpu.fixed[2][0002] = OP_CA(04051); /* 04002: load 0100o for Superbank bit */
    cpu.fixed[2][0003] = OP_EXTEND;
    cpu.fixed[2][0004] = OP_WRITE(AGC_CHAN_SUPERBNK);
    cpu.fixed[2][0005] = OP_CA(01410); /* 04005: read switched erasable bank 5 word 010 -> 777 */
    cpu.fixed[2][0006] = OP_AD(02020); /* 04006: add superbank 41o word 020 -> 777 + 1234 = 2011 */
    cpu.fixed[2][0007] = OP_TS(0120);  /* 04007: store 2011 */

    /* Constants in fixed-fixed bank 2 */
    cpu.fixed[2][0050] = (uint16_t)((031u << 10) | 5u); /* BB: FB=31o, EB=5 */
    cpu.fixed[2][0051] = AGC_SUPERBANK_BIT;

    /* Interrupt vector at 04100: increment erasable[0][0121] then RESUME */
    cpu.fixed[2][0100] = OP_CA(0121);
    cpu.fixed[2][0101] = OP_AD(04052);
    cpu.fixed[2][0102] = OP_TS(0121);
    cpu.fixed[2][0103] = OP_CA(AGC_REG_ARUPT);
    cpu.fixed[2][0104] = OP_RESUME;
    cpu.fixed[2][0052] = agc_encode_15(42);

    cpu.reg_z = 04000u;
    for (int i = 0; i < 6; i++) {
        agc_cpu_step(&cpu);
    }
    assert(agc_effective_fixed_bank(&cpu) == 041u);
    assert(agc_decode_16(cpu.reg_a) == 777);

    /* Trigger interrupt right before AD 02020 */
    bool irq_taken = agc_trigger_interrupt(&cpu, 04100u);
    assert(irq_taken);
    assert(cpu.in_isr);
    assert(!cpu.allow_interrupt);

    for (int i = 0; i < 5; i++) {
        agc_cpu_step(&cpu);
    }
    assert(!cpu.in_isr);
    assert(cpu.allow_interrupt);
    assert(agc_decode_15(cpu.erasable[0][0121]) == 42);
    assert(cpu.reg_z == 04006u);

    /* Finish AD 02020 and TS 0120 */
    agc_cpu_step(&cpu);
    agc_cpu_step(&cpu);
    assert(agc_decode_15(cpu.erasable[0][0120]) == 2011);
}

static void test_ccs_a_overflow_and_irq_inhibit(void) {
    agc_cpu_t cpu;
    agc_cpu_init(&cpu);

    /* Positive overflow in A: 0040005 (+16389), then CCS A should yield 0040004 and +0 offset */
    cpu.erasable[0][0100] = agc_encode_15(16383);
    cpu.erasable[0][0101] = agc_encode_15(6);
    cpu.fixed[2][0000] = OP_CA(0100);  /* 04000: A = +16383 */
    cpu.fixed[2][0001] = OP_AD(0101);  /* 04001: A = 0040005 (+16389, overflow) */
    cpu.fixed[2][0002] = OP_CCS(AGC_REG_A); /* 04002: A = odabs(0040005) = 0040004, Z = 04003 */
    cpu.fixed[2][0003] = OP_TS(0110);  /* 04003: stores 000004, A = +1, skips 04004 */

    cpu.reg_z = 04000u;
    agc_cpu_step(&cpu); /* CA 0100 */
    agc_cpu_step(&cpu); /* AD 0101 -> A = 0040005 (positive overflow) */
    assert(cpu.reg_a == 0040005u);
    assert(agc_detect_overflow_16(cpu.reg_a) == 1);

    /* Interrupts MUST be inhibited while A holds un-corrected overflow */
    assert(!agc_trigger_interrupt(&cpu, 04100u));
    assert(!cpu.in_isr);
    assert(cpu.reg_z == 04002u);

    /* CCS A preserves overflow bit 15 in A (0040004) and takes +0 offset (Z = 04003) */
    agc_cpu_step(&cpu);
    assert(cpu.reg_a == 0040004u);
    assert(cpu.reg_z == 04003u);

    /* Negative overflow in A: 0137772 (-16389) also inhibits interrupts, and CCS A -> 0040004, +2 offset */
    cpu.reg_a = 0137772u;
    assert(agc_detect_overflow_16(cpu.reg_a) == -1);
    assert(!agc_trigger_interrupt(&cpu, 04100u));
    cpu.fixed[2][0010] = OP_CCS(AGC_REG_A);
    cpu.reg_z = 04010u;
    agc_cpu_step(&cpu);
    assert(cpu.reg_a == 0040004u);
    assert(cpu.reg_z == 04013u);
}

int main(void) {
    test_ones_complement_and_overflow();
    test_ccs_mask_xch_mp_dv_bzf_index();
    test_banking_superbank_and_interrupts();
    test_ccs_a_overflow_and_irq_inhibit();
    printf("All C11 Block II AGC CPU model tests passed.\n");
    return 0;
}
