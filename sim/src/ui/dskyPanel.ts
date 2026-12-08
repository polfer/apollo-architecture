import type { DskyKey, DskyLamps, SimSnapshot } from "../physics/types.ts";

const LAMP_IDS: ReadonlyArray<keyof Omit<DskyLamps, "vnFlash">> = [
  "compActy",
  "uplinkActy",
  "noAtt",
  "stby",
  "keyRel",
  "oprErr",
  "temp",
  "gimbalLock",
  "prog",
  "restart",
  "tracker",
  "alt",
  "vel"
];

export interface DskyPanelCallbacks {
  onKeyPress: (key: DskyKey) => void;
  onOpenBookTopic: (topicId: string) => void;
}

export class DskyPanel {
  private readonly progEl: HTMLElement;
  private readonly verbEl: HTMLElement;
  private readonly nounEl: HTMLElement;
  private readonly r1El: HTMLElement;
  private readonly r2El: HTMLElement;
  private readonly r3El: HTMLElement;
  private readonly lampEls: Map<keyof Omit<DskyLamps, "vnFlash">, HTMLElement>;

  private readonly helpBadgeEl: HTMLElement;
  private readonly helpTextEl: HTMLElement;
  private readonly helpBtnEl: HTMLButtonElement;

  private activeHelpTopicId: string | null = null;

  constructor(callbacks: DskyPanelCallbacks, root: Document = document) {
    this.progEl = this.mustEl(root, "dsky-prog");
    this.verbEl = this.mustEl(root, "dsky-verb");
    this.nounEl = this.mustEl(root, "dsky-noun");
    this.r1El = this.mustEl(root, "dsky-r1");
    this.r2El = this.mustEl(root, "dsky-r2");
    this.r3El = this.mustEl(root, "dsky-r3");

    this.lampEls = new Map();
    for (const lampKey of LAMP_IDS) {
      this.lampEls.set(lampKey, this.mustEl(root, `dsky-lamp-${lampKey}`));
    }

    this.helpBadgeEl = this.mustEl(root, "dsky-help-badge");
    this.helpTextEl = this.mustEl(root, "dsky-help-text");
    this.helpBtnEl = this.mustEl(root, "dsky-help-btn") as HTMLButtonElement;

    this.helpBtnEl.addEventListener("click", () => {
      if (this.activeHelpTopicId) {
        callbacks.onOpenBookTopic(this.activeHelpTopicId);
      }
    });

    const keyButtons = root.querySelectorAll<HTMLButtonElement>("[data-dsky-key]");
    keyButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.dskyKey as DskyKey | undefined;
        if (key) {
          callbacks.onKeyPress(key);
        }
      });
    });
  }

  private mustEl(root: Document, id: string): HTMLElement {
    const el = root.getElementById(id);
    if (!el) {
      throw new Error(`Missing DSKY DOM element #${id}`);
    }
    return el;
  }

  update(snapshot: SimSnapshot): void {
    const { dsky } = snapshot;

    this.progEl.textContent = dsky.program;
    this.verbEl.textContent = dsky.verb;
    this.nounEl.textContent = dsky.noun;
    this.r1El.textContent = dsky.r1;
    this.r2El.textContent = dsky.r2;
    this.r3El.textContent = dsky.r3;

    this.verbEl.classList.toggle("is-flashing", dsky.lamps.vnFlash);
    this.nounEl.classList.toggle("is-flashing", dsky.lamps.vnFlash);

    for (const lampKey of LAMP_IDS) {
      const el = this.lampEls.get(lampKey);
      if (el) {
        el.classList.toggle("is-lit", dsky.lamps[lampKey]);
      }
    }

    this.updateContextualHelp(snapshot);
  }

  private updateContextualHelp(snapshot: SimSnapshot): void {
    const { dsky, activeAlarmOctal, mode, lrLocked, lrUpdatesEnabled } = snapshot;

    if (dsky.lamps.prog && activeAlarmOctal) {
      this.activeHelpTopicId = "alarm-1201-1202";
      const label = activeAlarmOctal === "01201" ? "1201 NO VAC" : "1202 NO CORE SETS";
      this.helpTextEl.textContent = `ALARM ${label}: Key V 0 5 N 0 9 ENTR, then RSET and KEY REL.`;
      this.helpBtnEl.textContent = "Why 1201/1202? (book/)";
      this.helpBadgeEl.hidden = false;
      return;
    }

    if (dsky.verb === "05" && dsky.noun === "09") {
      this.activeHelpTopicId = "dsky-workflows";
      this.helpTextEl.textContent = "V05N09 FAILREG displayed — press RSET to clear lamps, KEY REL to resume.";
      this.helpBtnEl.textContent = "DSKY Workflows (book/)";
      this.helpBadgeEl.hidden = false;
      return;
    }

    if (lrLocked && !lrUpdatesEnabled && mode === "P63") {
      this.activeHelpTopicId = "pdi-radar";
      this.helpTextEl.textContent = "Landing Radar locked — key V 5 7 ENTR to blend DELTAH updates.";
      this.helpBtnEl.textContent = "V57 & SERVICER (book/)";
      this.helpBadgeEl.hidden = false;
      return;
    }

    if (mode === "P64" && dsky.noun === "64") {
      this.activeHelpTopicId = "p64-lpd";
      this.helpTextEl.textContent = "V06N64 active — match R1 LPD angle on reticle; PRO or W/A/S/D to redesignate.";
      this.helpBtnEl.textContent = "P64 & LPD (book/)";
      this.helpBadgeEl.hidden = false;
      return;
    }

    this.activeHelpTopicId = null;
    this.helpBadgeEl.hidden = true;
  }
}
