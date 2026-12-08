/**
 * Educational TypeScript model of the Apollo DSKY (`PINBALL_GAME__BUTTONS_AND_LIGHTS.agc`)
 * Verb / Noun / Program human-computer interface state machine.
 *
 * EPISTEMIC NOTICE (`explanatory-model`):
 * This module models DSKY keystroke entry (`VERB`, `NOUN`, digits `0`-`9`, `ENTR`,
 * `CLR`, `PRO`, `KEY REL`, `RSET`), 5-digit electroluminescent registers (`R1`,
 * `R2`, `R3`), `PROG` display, and status lamps (`COMP ACTY`, `OPR ERR`, `KEY REL`,
 * `PROG`, `RESTART`, `V/N FLASH`). Real `PINBALL` encodes 7-segment relay states
 * into `DSPTAB` and Channel 10/11/13/163 hardware bits.
 */

export type DskyKey =
  | "VERB"
  | "NOUN"
  | "ENTR"
  | "CLR"
  | "PRO"
  | "KEY REL"
  | "RSET"
  | "+"
  | "-"
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9";

export interface DskyLamps {
  compActy: boolean;
  oprErr: boolean;
  keyRel: boolean;
  progAlarm: boolean;
  restart: boolean;
  vnFlash: boolean;
}

export interface DskyDisplayState {
  program: string;
  verb: string;
  noun: string;
  r1: string;
  r2: string;
  r3: string;
  lamps: DskyLamps;
}

type InputTarget = "IDLE" | "VERB" | "NOUN" | "PROGRAM_ENTRY" | "LOAD_DATA";

export class DskyController {
  private program = "00";
  private verb = "00";
  private noun = "00";
  private r1 = "+00000";
  private r2 = "+00000";
  private r3 = "+00000";
  private inputTarget: InputTarget = "IDLE";
  private buffer = "";
  private proCallbacks: Array<() => void> = [];
  private readonly nounData = new Map<string, [string, string, string]>();
  private readonly supportedPrograms = new Set<string>(["00", "12", "20", "37", "63", "64", "66"]);

  public readonly lamps: DskyLamps = {
    compActy: false,
    oprErr: false,
    keyRel: false,
    progAlarm: false,
    restart: false,
    vnFlash: false,
  };

  constructor() {
    // Seed representative Apollo 11 nouns (e.g. N68 lunar landing telemetry, N09 alarm codes)
    this.nounData.set("68", ["+00350", "-00042", "+01240"]); // slant range, alt rate, forward vel (illustrative)
    this.nounData.set("09", ["01202", "00000", "00000"]); // alarm register display
  }

  public setNounValues(noun: string, values: [string, string, string]): void {
    this.nounData.set(noun.padStart(2, "0"), values);
    if (this.verb === "16" && this.noun === noun.padStart(2, "0")) {
      this.r1 = values[0];
      this.r2 = values[1];
      this.r3 = values[2];
    }
  }

  public raiseProgramAlarm(alarmOctal: string, withRestart = true): void {
    this.lamps.progAlarm = true;
    this.lamps.restart = withRestart;
    this.nounData.set("09", [alarmOctal.padStart(5, "0"), "00000", "00000"]);
  }

  public requestOperatorDisplayControl(
    verb: string,
    noun: string,
    onProceed?: () => void,
  ): void {
    this.verb = verb.padStart(2, "0");
    this.noun = noun.padStart(2, "0");
    this.lamps.vnFlash = true;
    this.lamps.keyRel = true;
    if (onProceed !== undefined) {
      this.proCallbacks.push(onProceed);
    }
    const vals = this.nounData.get(this.noun);
    if (vals !== undefined) {
      [this.r1, this.r2, this.r3] = vals;
    }
  }

  public pressKey(key: DskyKey): void {
    if (key === "RSET") {
      this.lamps.oprErr = false;
      this.lamps.progAlarm = false;
      this.lamps.restart = false;
      return;
    }

    if (key === "KEY REL") {
      this.lamps.keyRel = false;
      this.lamps.vnFlash = false;
      return;
    }

    if (key === "PRO") {
      this.lamps.vnFlash = false;
      this.lamps.keyRel = false;
      const cb = this.proCallbacks.shift();
      if (cb !== undefined) {
        cb();
      }
      return;
    }

    if (key === "CLR") {
      this.buffer = "";
      this.lamps.oprErr = false;
      return;
    }

    if (key === "VERB") {
      this.inputTarget = "VERB";
      this.buffer = "";
      return;
    }

    if (key === "NOUN") {
      this.inputTarget = "NOUN";
      this.buffer = "";
      return;
    }

    if (/^[0-9]$/.test(key)) {
      if (this.inputTarget === "IDLE") {
        this.lamps.oprErr = true;
        return;
      }
      if (this.buffer.length < 2) {
        this.buffer += key;
        if (this.inputTarget === "VERB") {
          this.verb = this.buffer.padStart(2, "0");
        } else if (this.inputTarget === "NOUN") {
          this.noun = this.buffer.padStart(2, "0");
        } else if (this.inputTarget === "PROGRAM_ENTRY") {
          this.r1 = this.buffer.padStart(2, "0").padEnd(5, " ");
        }
      }
      return;
    }

    if (key === "ENTR") {
      this.executeVerbNoun();
      return;
    }

    // '+' or '-' only valid during LOAD_DATA in this simplified model
    if (this.inputTarget !== "LOAD_DATA") {
      this.lamps.oprErr = true;
    }
  }

  private executeVerbNoun(): void {
    if (this.inputTarget === "PROGRAM_ENTRY") {
      const targetProg = this.buffer.padStart(2, "0");
      if (!this.supportedPrograms.has(targetProg)) {
        this.lamps.oprErr = true;
        return;
      }
      this.program = targetProg;
      this.lamps.compActy = true;
      this.lamps.vnFlash = false;
      this.inputTarget = "IDLE";
      this.buffer = "";
      return;
    }

    if (this.verb === "37") {
      // V37E: Change Major Mode (Program). Prompt operator for 2-digit program number.
      this.inputTarget = "PROGRAM_ENTRY";
      this.buffer = "";
      this.lamps.vnFlash = true;
      return;
    }

    if (this.verb === "16" || this.verb === "06" || this.verb === "05") {
      const vals = this.nounData.get(this.noun);
      if (vals === undefined) {
        this.lamps.oprErr = true;
        return;
      }
      [this.r1, this.r2, this.r3] = vals;
      this.lamps.compActy = this.verb === "16";
      this.inputTarget = "IDLE";
      this.buffer = "";
      return;
    }

    this.lamps.oprErr = true;
  }

  public getDisplay(): DskyDisplayState {
    return {
      program: this.program,
      verb: this.verb,
      noun: this.noun,
      r1: this.r1,
      r2: this.r2,
      r3: this.r3,
      lamps: { ...this.lamps },
    };
  }
}
