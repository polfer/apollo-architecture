/**
 * Educational TypeScript model of the AGC Mathematical Interpreter VM
 * (`INTERPRETER.agc` in `Luminary099` / `Comanche055`).
 *
 * EPISTEMIC NOTICE (`explanatory-model`):
 * The real Block II AGC Interpreter packs two 7-bit interpretive opcodes per
 * 15-bit word and manipulates 28-bit double-precision / triple-precision vectors
 * inside a VAC pushdown stack (`PUSHLOC`/`FIXLOC`/`MPAC`). This TypeScript model
 * illuminates the Interpreter's stack machine, MPAC accumulator, vector/matrix
 * opcodes (`VLOAD`, `VAD`, `VSUB`, `DOT`, `CROSS`, `MXV`, `UNIT`, `PUSH`, `EXIT`),
 * and native-to-interpretive (`TC INTPRET` -> `EXIT`) mode switching using
 * modern TypeScript constructs (`erasableSyntaxOnly` compliant).
 */

export type Vec3 = readonly [number, number, number];
export type Mat3 = readonly [Vec3, Vec3, Vec3];

export type InterpreterValue = number | Vec3 | Mat3;

export type InterpreterOpcode =
  | { readonly op: "DLOAD"; readonly addr: string }
  | { readonly op: "DAD"; readonly addr: string }
  | { readonly op: "DMP"; readonly addr: string }
  | { readonly op: "VLOAD"; readonly addr: string }
  | { readonly op: "VAD"; readonly addr: string }
  | { readonly op: "VSUB"; readonly addr: string }
  | { readonly op: "DOT"; readonly addr: string }
  | { readonly op: "CROSS"; readonly addr: string }
  | { readonly op: "MXV"; readonly addr: string }
  | { readonly op: "UNIT" }
  | { readonly op: "PUSH" }
  | { readonly op: "PDDL"; readonly addr: string }
  | { readonly op: "STORE"; readonly addr: string }
  | { readonly op: "STOVL"; readonly addr: string }
  | { readonly op: "EXIT" };

export type ExecutionMode = "NATIVE_BASIC" | "INTERPRETER";

export class AgcInterpreterVM {
  public mode: ExecutionMode = "NATIVE_BASIC";
  public mpac: InterpreterValue = 0;
  public readonly stack: InterpreterValue[] = [];
  public readonly memory = new Map<string, InterpreterValue>();
  public readonly trace: string[] = [];

  public setMemory(addr: string, value: InterpreterValue): void {
    this.memory.set(addr, value);
  }

  public getMemory(addr: string): InterpreterValue {
    const val = this.memory.get(addr);
    if (val === undefined) {
      throw new Error(`Uninitialized Interpreter memory address: ${addr}`);
    }
    return val;
  }

  private popScalar(): number {
    const val = this.stack.pop();
    if (typeof val !== "number") {
      throw new Error("Expected scalar on Interpreter pushdown stack");
    }
    return val;
  }

  private popVec3(): Vec3 {
    const val = this.stack.pop();
    if (!Array.isArray(val) || val.length !== 3 || typeof val[0] !== "number") {
      throw new Error("Expected Vec3 on Interpreter pushdown stack");
    }
    return val as Vec3;
  }

  private asScalar(v: InterpreterValue): number {
    if (typeof v !== "number") {
      throw new Error("Expected scalar value in MPAC or operand");
    }
    return v;
  }

  private asVec3(v: InterpreterValue): Vec3 {
    if (!Array.isArray(v) || v.length !== 3 || typeof v[0] !== "number") {
      throw new Error("Expected Vec3 in MPAC or operand");
    }
    return v as Vec3;
  }

  private asMat3(v: InterpreterValue): Mat3 {
    if (!Array.isArray(v) || v.length !== 3 || !Array.isArray(v[0])) {
      throw new Error("Expected Mat3 operand");
    }
    return v as Mat3;
  }

  /**
   * Enter Interpreter mode (`TC INTPRET`), run interpretive instructions until `EXIT`,
   * and return to `NATIVE_BASIC` mode.
   */
  public runInterpretiveBlock(program: ReadonlyArray<InterpreterOpcode>): void {
    this.mode = "INTERPRETER";
    this.trace.push("TC INTPRET -> mode=INTERPRETER");

    for (const instr of program) {
      this.trace.push(instr.op);
      switch (instr.op) {
        case "DLOAD": {
          this.mpac = this.asScalar(this.getMemory(instr.addr));
          break;
        }
        case "DAD": {
          const rhs = this.asScalar(this.getMemory(instr.addr));
          this.mpac = this.asScalar(this.mpac) + rhs;
          break;
        }
        case "DMP": {
          const rhs = this.asScalar(this.getMemory(instr.addr));
          this.mpac = this.asScalar(this.mpac) * rhs;
          break;
        }
        case "VLOAD": {
          this.mpac = this.asVec3(this.getMemory(instr.addr));
          break;
        }
        case "VAD": {
          const a = this.asVec3(this.mpac);
          const b = this.asVec3(this.getMemory(instr.addr));
          this.mpac = [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
          break;
        }
        case "VSUB": {
          const a = this.asVec3(this.mpac);
          const b = this.asVec3(this.getMemory(instr.addr));
          this.mpac = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
          break;
        }
        case "DOT": {
          const a = this.asVec3(this.mpac);
          const b = this.asVec3(this.getMemory(instr.addr));
          this.mpac = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
          break;
        }
        case "CROSS": {
          const a = this.asVec3(this.mpac);
          const b = this.asVec3(this.getMemory(instr.addr));
          this.mpac = [
            a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0],
          ];
          break;
        }
        case "MXV": {
          const m = this.asMat3(this.getMemory(instr.addr));
          const v = this.asVec3(this.mpac);
          this.mpac = [
            m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
            m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
            m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
          ];
          break;
        }
        case "UNIT": {
          const v = this.asVec3(this.mpac);
          const mag = Math.hypot(v[0], v[1], v[2]);
          if (mag === 0) {
            throw new Error("UNIT on zero vector");
          }
          this.mpac = [v[0] / mag, v[1] / mag, v[2] / mag];
          break;
        }
        case "PUSH": {
          this.stack.push(this.mpac);
          break;
        }
        case "PDDL": {
          this.stack.push(this.mpac);
          this.mpac = this.asScalar(this.getMemory(instr.addr));
          break;
        }
        case "STORE": {
          this.memory.set(instr.addr, this.mpac);
          break;
        }
        case "STOVL": {
          this.memory.set(instr.addr, this.mpac);
          this.mpac = this.asVec3(this.getMemory(instr.addr));
          break;
        }
        case "EXIT": {
          this.mode = "NATIVE_BASIC";
          this.trace.push("EXIT -> mode=NATIVE_BASIC");
          return;
        }
      }
    }
  }

  public popScalarForTest(): number {
    return this.popScalar();
  }

  public popVec3ForTest(): Vec3 {
    return this.popVec3();
  }
}
