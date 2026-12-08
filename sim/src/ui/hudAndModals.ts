import type { CaptionEntry } from "../audio/voiceAndAudio.ts";
import { DEG_PER_RAD, FT_PER_M } from "../physics/constants.ts";
import type {
  BookTopic,
  DifficultyLevel,
  MissionScenario,
  SimSnapshot
} from "../physics/types.ts";
import {
  BOOK_TOPICS,
  getBookTopic,
  renderBookMarkdown
} from "../references/bookLinks.ts";
import { MISSION_SCENARIOS } from "../scenarios/catalog.ts";

export interface HudCallbacks {
  onSelectScenario: (scenarioId: string, difficulty: DifficultyLevel) => void;
  onResetMission: () => void;
  onSetTimeWarp: (warp: 1 | 2 | 4) => void;
  onToggleMute: () => boolean;
}

interface DrawerHistoryEntry {
  title: string;
  bookPath: string;
  topic?: BookTopic;
}

function encodeRepoRelativePath(relPath: string): string {
  return "../" + relPath.split("/").map(encodeURIComponent).join("/");
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mm = Math.floor(s / 60).toString().padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `T+ ${mm}:${ss}`;
}

export class HudAndModals {
  private readonly callbacks: HudCallbacks;

  private readonly metaMissionBadge: HTMLElement;
  private readonly metaDifficultyBadge: HTMLElement;
  private readonly metaClock: HTMLElement;
  private readonly warpButtons: NodeListOf<HTMLButtonElement>;
  private readonly btnToggleObjectives: HTMLButtonElement;
  private readonly btnMute: HTMLButtonElement;
  private readonly btnMissions: HTMLButtonElement;
  private readonly btnBookDrawer: HTMLButtonElement;
  private readonly btnReset: HTMLButtonElement;

  private readonly objectiveStrip: HTMLElement;
  private readonly objectiveTitle: HTMLElement;
  private readonly objectiveList: HTMLElement;
  private readonly objectiveTopics: HTMLElement;

  private readonly commSpeaker: HTMLElement;
  private readonly commText: HTMLElement;
  private readonly commBookLink: HTMLButtonElement;
  private readonly btnCommLog: HTMLButtonElement;
  private readonly commLogDrawer: HTMLElement;
  private readonly btnCloseCommLog: HTMLButtonElement;
  private readonly commLogList: HTMLElement;

  private readonly missionModal: HTMLElement;
  private readonly btnCloseMissionModal: HTMLButtonElement;
  private readonly diffButtons: NodeListOf<HTMLButtonElement>;
  private readonly trainingListEl: HTMLElement;
  private readonly challengeListEl: HTMLElement;

  private readonly debriefModal: HTMLElement;
  private readonly debriefOutcomePill: HTMLElement;
  private readonly debriefScoreBox: HTMLElement;
  private readonly debriefReason: HTMLElement;
  private readonly debriefTelemetryGrid: HTMLElement;
  private readonly debriefBookLinks: HTMLElement;
  private readonly btnDebriefRetry: HTMLButtonElement;
  private readonly btnDebriefMissions: HTMLButtonElement;

  private readonly bookDrawer: HTMLElement;
  private readonly bookDrawerTitle: HTMLElement;
  private readonly btnBookBack: HTMLButtonElement;
  private readonly btnCloseBookDrawer: HTMLButtonElement;
  private readonly bookTopicList: HTMLElement;
  private readonly bookArticleMeta: HTMLElement;
  private readonly bookArticleSummary: HTMLElement;
  private readonly bookArticleContent: HTMLElement;

  private selectedDifficulty: DifficultyLevel = "ASTRONAUT";
  private currentScenario: MissionScenario = MISSION_SCENARIOS[0];
  private activeCaptionTopicId: string | null = null;
  private lastCaptionLogLen = -1;
  private lastOutcome = "ACTIVE";

  private stemIndex: Record<string, string> = {};
  private bookHistory: DrawerHistoryEntry[] = [];
  private activeBookTopicId: string | null = null;
  private fetchSeq = 0;

  constructor(callbacks: HudCallbacks, root: Document = document) {
    this.callbacks = callbacks;

    this.metaMissionBadge = this.mustEl(root, "meta-mission-badge");
    this.metaDifficultyBadge = this.mustEl(root, "meta-difficulty-badge");
    this.metaClock = this.mustEl(root, "meta-clock");
    this.warpButtons = root.querySelectorAll<HTMLButtonElement>("[data-warp]");
    this.btnToggleObjectives = this.mustEl(root, "btn-toggle-objectives") as HTMLButtonElement;
    this.btnMute = this.mustEl(root, "btn-mute") as HTMLButtonElement;
    this.btnMissions = this.mustEl(root, "btn-missions") as HTMLButtonElement;
    this.btnBookDrawer = this.mustEl(root, "btn-book-drawer") as HTMLButtonElement;
    this.btnReset = this.mustEl(root, "btn-reset") as HTMLButtonElement;

    this.objectiveStrip = this.mustEl(root, "objective-strip");
    this.objectiveTitle = this.mustEl(root, "objective-title");
    this.objectiveList = this.mustEl(root, "objective-list");
    this.objectiveTopics = this.mustEl(root, "objective-topics");

    this.commSpeaker = this.mustEl(root, "comm-speaker");
    this.commText = this.mustEl(root, "comm-text");
    this.commBookLink = this.mustEl(root, "comm-book-link") as HTMLButtonElement;
    this.btnCommLog = this.mustEl(root, "btn-comm-log") as HTMLButtonElement;
    this.commLogDrawer = this.mustEl(root, "comm-log-drawer");
    this.btnCloseCommLog = this.mustEl(root, "btn-close-comm-log") as HTMLButtonElement;
    this.commLogList = this.mustEl(root, "comm-log-list");

    this.missionModal = this.mustEl(root, "mission-modal");
    this.btnCloseMissionModal = this.mustEl(root, "btn-close-mission-modal") as HTMLButtonElement;
    this.diffButtons = root.querySelectorAll<HTMLButtonElement>("[data-difficulty]");
    this.trainingListEl = this.mustEl(root, "training-scenario-list");
    this.challengeListEl = this.mustEl(root, "challenge-scenario-list");

    this.debriefModal = this.mustEl(root, "debrief-modal");
    this.debriefOutcomePill = this.mustEl(root, "debrief-outcome-pill");
    this.debriefScoreBox = this.mustEl(root, "debrief-score-box");
    this.debriefReason = this.mustEl(root, "debrief-reason");
    this.debriefTelemetryGrid = this.mustEl(root, "debrief-telemetry-grid");
    this.debriefBookLinks = this.mustEl(root, "debrief-book-links");
    this.btnDebriefRetry = this.mustEl(root, "btn-debrief-retry") as HTMLButtonElement;
    this.btnDebriefMissions = this.mustEl(root, "btn-debrief-missions") as HTMLButtonElement;

    this.bookDrawer = this.mustEl(root, "book-drawer");
    this.bookDrawerTitle = this.mustEl(root, "book-drawer-title");
    this.btnBookBack = this.mustEl(root, "btn-book-back") as HTMLButtonElement;
    this.btnCloseBookDrawer = this.mustEl(root, "btn-close-book-drawer") as HTMLButtonElement;
    this.bookTopicList = this.mustEl(root, "book-topic-list");
    this.bookArticleMeta = this.mustEl(root, "book-article-meta");
    this.bookArticleSummary = this.mustEl(root, "book-article-summary");
    this.bookArticleContent = this.mustEl(root, "book-article-content");

    this.bindEvents();
    this.renderBookTopicList();
    void this.loadBookIndex();
  }

  private mustEl(root: Document, id: string): HTMLElement {
    const el = root.getElementById(id);
    if (!el) {
      throw new Error(`Missing HUD/modal DOM element #${id}`);
    }
    return el;
  }

  private bindEvents(): void {
    this.warpButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = Number(btn.dataset.warp) as 1 | 2 | 4;
        if (w === 1 || w === 2 || w === 4) {
          this.callbacks.onSetTimeWarp(w);
        }
      });
    });

    this.btnToggleObjectives.addEventListener("click", () => {
      const nextHidden = !this.objectiveStrip.hidden;
      this.objectiveStrip.hidden = nextHidden;
      this.btnToggleObjectives.setAttribute("aria-expanded", String(!nextHidden));
    });

    this.btnMute.addEventListener("click", () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? "Audio: OFF" : "Audio: ON";
      this.btnMute.setAttribute("aria-pressed", String(muted));
    });

    this.btnMissions.addEventListener("click", () => this.openMissionModal());
    this.btnCloseMissionModal.addEventListener("click", () => this.closeMissionModal());

    this.btnReset.addEventListener("click", () => {
      this.closeDebriefModal();
      this.callbacks.onResetMission();
    });

    this.btnBookDrawer.addEventListener("click", () => {
      if (this.bookDrawer.hidden) {
        const defaultTopic = this.currentScenario.recommendedBookTopics[0] ?? BOOK_TOPICS[0].id;
        this.openBookTopic(defaultTopic);
      } else {
        this.closeBookDrawer();
      }
    });

    this.btnCloseBookDrawer.addEventListener("click", () => this.closeBookDrawer());
    this.btnBookBack.addEventListener("click", () => this.navigateBookBack());

    this.commBookLink.addEventListener("click", () => {
      if (this.activeCaptionTopicId) {
        this.openBookTopic(this.activeCaptionTopicId);
      }
    });

    this.btnCommLog.addEventListener("click", () => {
      this.commLogDrawer.hidden = !this.commLogDrawer.hidden;
    });
    this.btnCloseCommLog.addEventListener("click", () => {
      this.commLogDrawer.hidden = true;
    });

    this.diffButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const diff = btn.dataset.difficulty as DifficultyLevel | undefined;
        if (diff) {
          this.selectedDifficulty = diff;
          this.diffButtons.forEach((b) =>
            b.classList.toggle("is-selected", b.dataset.difficulty === diff)
          );
        }
      });
    });

    this.btnDebriefRetry.addEventListener("click", () => {
      this.closeDebriefModal();
      this.callbacks.onResetMission();
    });
    this.btnDebriefMissions.addEventListener("click", () => {
      this.closeDebriefModal();
      this.openMissionModal();
    });

    // Delegated click handler for [[Wikilink]] navigation inside rendered book articles
    this.bookArticleContent.addEventListener("click", (e) => {
      const target = e.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>(".book-wikilink");
      if (!link) return;
      e.preventDefault();
      const bookPath = link.dataset.bookPath;
      if (bookPath) {
        const matchedTopic = BOOK_TOPICS.find((t) => t.bookPath === bookPath);
        const title =
          matchedTopic?.title ??
          bookPath.split("/").pop()?.replace(/\.md$/i, "") ??
          bookPath;
        this.openBookPath(bookPath, title, matchedTopic, true);
      }
    });
  }

  private async loadBookIndex(): Promise<void> {
    for (const endpoint of ["./dist/book-index.json", "/api/book-index"]) {
      try {
        const resp = await fetch(endpoint, { cache: "no-store" });
        if (resp.ok) {
          const data = (await resp.json()) as Record<string, string>;
          if (data && typeof data === "object") {
            this.stemIndex = data;
            return;
          }
        }
      } catch {
        // Try next endpoint or fall back to built-in index in bookLinks.ts
      }
    }
  }

  setScenario(scenario: MissionScenario, difficulty: DifficultyLevel): void {
    this.currentScenario = scenario;
    this.selectedDifficulty = difficulty;
    this.lastOutcome = "ACTIVE";
    this.lastCaptionLogLen = -1;
    this.closeDebriefModal();

    this.metaMissionBadge.textContent = `${scenario.code} · ${scenario.title}`;
    this.metaDifficultyBadge.textContent = difficulty;

    this.objectiveTitle.textContent = scenario.subtitle;
    this.objectiveList.replaceChildren();
    for (const obj of scenario.objectives) {
      const li = document.createElement("li");
      li.textContent = obj;
      this.objectiveList.appendChild(li);
    }

    this.objectiveTopics.replaceChildren();
    for (const topicId of scenario.recommendedBookTopics.slice(0, 3)) {
      const topic = getBookTopic(topicId);
      if (!topic) continue;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "topic-chip";
      chip.textContent = topic.title;
      chip.addEventListener("click", () => this.openBookTopic(topic.id));
      this.objectiveTopics.appendChild(chip);
    }

    this.diffButtons.forEach((b) =>
      b.classList.toggle("is-selected", b.dataset.difficulty === difficulty)
    );
    this.renderScenarioCards();
  }

  update(
    snapshot: SimSnapshot,
    activeCaption: CaptionEntry | null,
    captionLog: readonly CaptionEntry[]
  ): void {
    this.metaClock.textContent = formatClock(snapshot.missionTimeS);
    this.metaDifficultyBadge.textContent = snapshot.difficulty;

    this.warpButtons.forEach((btn) => {
      const w = Number(btn.dataset.warp);
      btn.classList.toggle("is-active", w === snapshot.timeWarp);
    });

    // Comm Captions
    if (activeCaption) {
      this.commSpeaker.textContent = activeCaption.speaker;
      this.commSpeaker.dataset.speaker = activeCaption.speaker;
      this.commText.textContent = activeCaption.text;
      if (activeCaption.bookTopicId && getBookTopic(activeCaption.bookTopicId)) {
        const topic = getBookTopic(activeCaption.bookTopicId);
        this.activeCaptionTopicId = activeCaption.bookTopicId;
        this.commBookLink.textContent = `book/: ${topic?.title ?? activeCaption.bookTopicId}`;
        this.commBookLink.hidden = false;
      } else {
        this.activeCaptionTopicId = null;
        this.commBookLink.hidden = true;
      }
    } else {
      this.commSpeaker.textContent = "CAPCOM";
      this.commSpeaker.dataset.speaker = "ALDRIN";
      this.commText.textContent = "Flight loop nominal — monitor instruments.";
      this.activeCaptionTopicId = null;
      this.commBookLink.hidden = true;
    }

    if (captionLog.length !== this.lastCaptionLogLen) {
      this.lastCaptionLogLen = captionLog.length;
      this.renderCaptionLog(captionLog);
    }

    // Trigger Mission Debrief when mission concludes
    if (this.lastOutcome === "ACTIVE" && snapshot.outcome !== "ACTIVE") {
      this.openDebriefModal(snapshot);
    }
    this.lastOutcome = snapshot.outcome;
  }

  private renderCaptionLog(captionLog: readonly CaptionEntry[]): void {
    this.commLogList.replaceChildren();
    const recent = captionLog.slice(-18).reverse();
    for (const entry of recent) {
      const li = document.createElement("li");
      li.textContent = `[${formatClock(entry.timestampS)}] ${entry.speaker}: ${entry.text}`;
      this.commLogList.appendChild(li);
    }
  }

  openMissionModal(): void {
    this.renderScenarioCards();
    this.missionModal.hidden = false;
  }

  closeMissionModal(): void {
    this.missionModal.hidden = true;
  }

  private renderScenarioCards(): void {
    this.trainingListEl.replaceChildren();
    this.challengeListEl.replaceChildren();

    for (const scenario of MISSION_SCENARIOS) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "scenario-card";
      card.dataset.scenarioId = scenario.id;
      if (scenario.id === this.currentScenario.id) {
        card.classList.add("is-active");
      }

      const top = document.createElement("div");
      top.className = "scenario-card-top";
      top.innerHTML = `<span>${scenario.code} · ${scenario.initialMode}</span><span>${scenario.terrainPreset}</span>`;

      const title = document.createElement("div");
      title.className = "scenario-card-title";
      title.textContent = scenario.title;

      const desc = document.createElement("div");
      desc.className = "scenario-card-desc";
      desc.textContent = scenario.description;

      card.append(top, title, desc);
      card.addEventListener("click", () => {
        this.closeMissionModal();
        this.callbacks.onSelectScenario(scenario.id, this.selectedDifficulty);
      });

      if (scenario.category === "TRAINING") {
        this.trainingListEl.appendChild(card);
      } else {
        this.challengeListEl.appendChild(card);
      }
    }
  }

  private openDebriefModal(snapshot: SimSnapshot): void {
    const safe = snapshot.outcome === "LANDED_SAFE";
    this.debriefOutcomePill.textContent = snapshot.outcome.replaceAll("_", " ");
    this.debriefOutcomePill.classList.toggle("is-fail", !safe);
    this.debriefScoreBox.textContent = snapshot.score !== null ? `${snapshot.score}/100` : "0/100";
    this.debriefReason.textContent = snapshot.debriefReason ?? "Mission terminated.";

    const sinkFps = Math.abs(snapshot.velVerticalMs * FT_PER_M);
    const horizFps = Math.hypot(snapshot.velDownrangeMs, snapshot.velCrossrangeMs) * FT_PER_M;
    const tiltDeg = Math.hypot(snapshot.pitchRad, snapshot.rollRad) * DEG_PER_RAD;

    const stats: Array<[string, string]> = [
      ["Touchdown / Final Sink", `${sinkFps.toFixed(1)} ft/s`],
      ["Horizontal Velocity", `${horizFps.toFixed(1)} ft/s`],
      ["LM Tilt / Terrain Slope", `${tiltDeg.toFixed(1)}° / ${snapshot.terrainSlopeDeg.toFixed(1)}°`],
      ["DPS Propellant Rem", `${snapshot.fuelPercent.toFixed(1)}% (${Math.round(snapshot.hoverSecondsRemaining)} s)`],
      ["Site Offset (DR / CR)", `${snapshot.downrangeM.toFixed(0)} m / ${snapshot.crossrangeM.toFixed(0)} m`],
      ["Elapsed Time", formatClock(snapshot.missionTimeS)]
    ];

    this.debriefTelemetryGrid.replaceChildren();
    for (const [label, value] of stats) {
      const box = document.createElement("div");
      box.className = "debrief-stat";
      const sp = document.createElement("span");
      sp.textContent = label;
      const st = document.createElement("strong");
      st.textContent = value;
      box.append(sp, st);
      this.debriefTelemetryGrid.appendChild(box);
    }

    this.debriefBookLinks.replaceChildren();
    const topicIds = new Set<string>([
      ...this.currentScenario.recommendedBookTopics,
      "touchdown-p68"
    ]);
    for (const id of topicIds) {
      const topic = getBookTopic(id);
      if (!topic) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "topic-chip";
      btn.textContent = topic.title;
      btn.addEventListener("click", () => this.openBookTopic(topic.id));
      this.debriefBookLinks.appendChild(btn);
    }

    this.debriefModal.hidden = false;
  }

  closeDebriefModal(): void {
    this.debriefModal.hidden = true;
  }

  private renderBookTopicList(): void {
    this.bookTopicList.replaceChildren();
    for (const topic of BOOK_TOPICS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "book-topic-btn";
      btn.dataset.topicId = topic.id;
      btn.textContent = topic.title;
      btn.addEventListener("click", () => this.openBookTopic(topic.id));
      this.bookTopicList.appendChild(btn);
    }
  }

  openBookTopic(topicId: string): void {
    const topic = getBookTopic(topicId) ?? BOOK_TOPICS[0];
    this.openBookPath(topic.bookPath, topic.title, topic, true);
  }

  closeBookDrawer(): void {
    this.bookDrawer.hidden = true;
  }

  private navigateBookBack(): void {
    if (this.bookHistory.length <= 1) return;
    this.bookHistory.pop();
    const prev = this.bookHistory[this.bookHistory.length - 1];
    if (prev) {
      this.openBookPath(prev.bookPath, prev.title, prev.topic, false);
    }
  }

  private openBookPath(
    bookPath: string,
    title: string,
    topic: BookTopic | undefined,
    pushHistory: boolean
  ): void {
    this.bookDrawer.hidden = false;
    this.bookDrawerTitle.textContent = title;
    this.activeBookTopicId = topic?.id ?? null;

    if (pushHistory) {
      const top = this.bookHistory[this.bookHistory.length - 1];
      if (!top || top.bookPath !== bookPath) {
        this.bookHistory.push({ title, bookPath, topic });
      }
    }
    this.btnBookBack.disabled = this.bookHistory.length <= 1;

    const buttons = this.bookTopicList.querySelectorAll<HTMLButtonElement>(".book-topic-btn");
    buttons.forEach((b) =>
      b.classList.toggle("is-active", b.dataset.topicId === this.activeBookTopicId)
    );

    this.bookArticleMeta.textContent = topic
      ? `${bookPath} · Refs: ${topic.references.join(", ")}`
      : bookPath;

    if (topic) {
      this.bookArticleSummary.textContent = topic.summary;
      this.bookArticleSummary.hidden = false;
    } else {
      this.bookArticleSummary.hidden = true;
    }

    this.bookArticleContent.innerHTML = "<p>Loading chapter from book/…</p>";
    const seq = ++this.fetchSeq;

    void this.fetchAndRenderBookMarkdown(bookPath, seq);
  }

  private async fetchAndRenderBookMarkdown(bookPath: string, seq: number): Promise<void> {
    try {
      const url = encodeRepoRelativePath(bookPath);
      const resp = await fetch(url, { cache: "no-store" });
      if (seq !== this.fetchSeq) return;
      if (!resp.ok) {
        this.bookArticleContent.innerHTML = `<p>Unable to load <code>${escapeHtml(bookPath)}</code> (HTTP ${resp.status}). Summary above remains available offline.</p>`;
        return;
      }
      const md = await resp.text();
      if (seq !== this.fetchSeq) return;
      this.bookArticleContent.innerHTML = renderBookMarkdown(md, this.stemIndex, bookPath);
      this.bookArticleContent.parentElement?.scrollTo({ top: 0 });
    } catch {
      if (seq !== this.fetchSeq) return;
      this.bookArticleContent.innerHTML = `<p>Offline fetch unavailable for <code>${escapeHtml(bookPath)}</code>. Start the simulator via <code>node sim/serve.mjs</code> to browse full Markdown chapters.</p>`;
    }
  }

  isBlockingKeyboard(): boolean {
    return !this.missionModal.hidden || !this.debriefModal.hidden;
  }
}
