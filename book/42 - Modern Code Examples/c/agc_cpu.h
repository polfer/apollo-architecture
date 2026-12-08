/*
 * Educational Block II AGC CPU & Memory Architecture Model (C11, zero external libs).
 *
 * EPISTEMIC NOTICE (`explanatory-model`):
 * This header/implementation provides an educational C11 model of the Block II
 * Apollo Guidance Computer central registers, 15-bit 1's complement arithmetic
 * with 16-bit internal overflow in A/L/Q, erasable/fixed banking + Superbank,
 * EXTEND/INDEX prefixes, core instructions (TC, CCS, TCF, CA, CS, INDEX, TS,
 * XCH, AD, MASK, READ, WRITE, DV, BZF, SU, MP, RESUME), and interrupt save/resume.
 *
 * It is designed for architectural clarity rather than sub-cycle T1-T12 pulse
 * fidelity or full peripheral I/O emulation (use Virtual AGC `yaAGC` for bit-exact
 * Apollo 11 rope execution).
 */

#ifndef AGC_CPU_H
#define AGC_CPU_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/* Bit masks (15-bit memory words; 16-bit internal A/L/Q registers) */
#define AGC_MASK_12 007777u
#define AGC_MASK_14 037777u
#define AGC_MASK_15 077777u
#define AGC_MASK_16 0177777u

#define AGC_SIGN_15 040000u
#define AGC_SIGN_16 0100000u

#define AGC_POS_ZERO 000000u
#define AGC_NEG_ZERO 077777u

/* Memory geometry */
#define AGC_ERASABLE_BANKS 8
#define AGC_ERASABLE_BANK_WORDS 256
#define AGC_FIXED_BANKS 36 /* Banks 00..43 octal (including Superbank 40..43) */
#define AGC_FIXED_BANK_WORDS 1024
#define AGC_NUM_CHANNELS 512

/* Memory-mapped central & interrupt register addresses (octal) */
enum {
    AGC_REG_A = 000,
    AGC_REG_L = 001,
    AGC_REG_Q = 002,
    AGC_REG_EB = 003,
    AGC_REG_FB = 004,
    AGC_REG_Z = 005,
    AGC_REG_BB = 006,
    AGC_REG_ZERO = 007,
    AGC_REG_ARUPT = 010,
    AGC_REG_LRUPT = 011,
    AGC_REG_QRUPT = 012,
    AGC_REG_ZRUPT = 015,
    AGC_REG_BBRUPT = 016,
    AGC_REG_BRUPT = 017
};

#define AGC_CHAN_SUPERBNK 007
#define AGC_SUPERBANK_BIT 0100u /* Bit 7 (octal 100) in Channel 7 */

typedef struct {
    /* Architectural central registers exposed as fields for inspection */
    uint16_t reg_a;  /* 16-bit internal accumulator (S2 + S1 + 14-bit magnitude) */
    uint16_t reg_l;  /* 16-bit lower product / remainder register */
    uint16_t reg_q;  /* 16-bit return address register */
    uint16_t reg_eb; /* 15-bit Erasable Bank register (bits 11..9 -> bank 0..7) */
    uint16_t reg_fb; /* 15-bit Fixed Bank register (bits 15..11 -> bank 0..37o) */
    uint16_t reg_z;  /* 12-bit Program Counter (next instruction address) */
    uint16_t reg_bb; /* 15-bit Both Banks register (FB | EB_low3) */
    uint16_t reg_s;  /* 12-bit last effective memory address register */

    /* Control flip-flops */
    bool extend;        /* Next instruction uses extended opcode set */
    bool allow_interrupt;
    bool in_isr;
    bool halted;
    uint16_t index_val; /* Pending INDEX offset (15-bit 1's complement) */
    uint64_t cycle_count;

    /* Memory arrays (15-bit words) */
    uint16_t erasable[AGC_ERASABLE_BANKS][AGC_ERASABLE_BANK_WORDS];
    uint16_t fixed[AGC_FIXED_BANKS][AGC_FIXED_BANK_WORDS];
    uint16_t io_channels[AGC_NUM_CHANNELS];
} agc_cpu_t;

/* Initialization and 1's complement helpers */
void agc_cpu_init(agc_cpu_t *cpu);

uint16_t agc_sign_extend_15_to_16(uint16_t word15);
uint16_t agc_overflow_correct_16_to_15(uint16_t word16);
int agc_detect_overflow_16(uint16_t word16);
uint16_t agc_add_16(uint16_t a16, uint16_t b16);
uint16_t agc_encode_15(int32_t value);
int32_t agc_decode_15(uint16_t word15);
int32_t agc_decode_16(uint16_t word16);

/* Banking & memory access */
uint16_t agc_effective_fixed_bank(const agc_cpu_t *cpu);
uint16_t agc_read_mem12(agc_cpu_t *cpu, uint16_t addr12);
void agc_write_mem12(agc_cpu_t *cpu, uint16_t addr12, uint16_t val15);

/* Instruction execution & interrupts */
int agc_cpu_step(agc_cpu_t *cpu);
bool agc_trigger_interrupt(agc_cpu_t *cpu, uint16_t vector_addr12);

#ifdef __cplusplus
}
#endif

#endif /* AGC_CPU_H */
