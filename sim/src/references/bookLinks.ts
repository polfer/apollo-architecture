import type { BookTopic, GuidanceMode } from "../physics/types.ts";

export const BOOK_TOPICS: readonly BookTopic[] = [
  {
    id: "descent-overview",
    title: "Powered Descent State Machine (P63–P68)",
    bookPath: "book/14 - Landing on the Moon/Chapter 14 - Landing on the Moon.md",
    summary:
      "Luminary099 partitioned the 12-minute lunar landing into numbered mission programs (P63 braking, P64 approach/LPD, P65 auto terminal, P66 semiautomatic ROD, P67 manual throttle, and P68 landing confirmation) dispatched via WCHPHASE and WCHVERT. Apollo 11 flew P63 -> P64 -> P66 -> P68.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-001", "REF-A11-002"]
  },
  {
    id: "p63-braking",
    title: "P63 Braking, QUADGUID & Throttle Servo",
    bookPath: "book/14 - Landing on the Moon/P63 Braking Phase Guidance.md",
    summary:
      "During P63 (WCHPHASE = 0, BRAKQUAD), Luminary099 solved a quartic trajectory polynomial via Newton-Raphson root finder ROOTPSRS (TTF/8) and quadratic guidance law QUADGUID, commanding DPS full throttle (FLATOUT) and tapering into the 10%–60% throttleable band with WHERETO hysteresis near High Gate.",
    references: ["REF-AGC-002", "REF-A11-002", "REF-NASA-001"]
  },
  {
    id: "pdi-radar",
    title: "PDI, SERVICER & Landing Radar (V57)",
    bookPath: "book/14 - Landing on the Moon/Powered Descent Initiation and Landing Radar.md",
    summary:
      "Every 2.0 seconds, SERVICER (AVERAGE G) integrated PIPA accelerometer pulses and lunar gravity. Once the 4-beam Landing Radar locked onto the surface below ~39,000 ft, V06N68 R3 displayed DELTAH (~-2,900 ft on Apollo 11) until the crew keyed V57E to blend radar altitude and Doppler velocity into the inertial state.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-002"]
  },
  {
    id: "p64-lpd",
    title: "P64 Approach & Landing Point Designator (V06N64)",
    bookPath: "book/14 - Landing on the Moon/P64 Approach Phase and Landing Point Designator.md",
    summary:
      "At High Gate (~7,500 ft), EXTLOGIC switched to P64 (WCHPHASE = 1, APPRQUAD). EXNORM pointed the Commander's window toward the landing target, V06N64 R1 displayed the LPD depression angle (LOOKANGL) and redesignation time, and discrete ACA clicks fired RUPT10 (PITFALL/REDESIG) to shift the aimpoint.",
    references: ["REF-AGC-002", "REF-A11-002", "REF-NASA-001", "REF-A11-001"]
  },
  {
    id: "lpd-glossary",
    title: "Landing Point Designator (LPD) Reticle",
    bookPath: "book/35 - Glossary/Landing Point Designator.md",
    summary:
      "The LPD consisted of dual parallax-free angular reticle scales etched onto the Commander's triangular window (0 deg to 46 deg). Matching the V06N64/V16N64 angle on the reticle showed the exact surface spot targeted by Luminary099, letting Armstrong spot West Crater and fly clear in P66.",
    references: ["REF-NASA-001", "REF-AGC-002"]
  },
  {
    id: "p66-rod",
    title: "P65 vs P66 Semiautomatic ROD (GUILDENSTERN)",
    bookPath: "book/14 - Landing on the Moon/P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11.md",
    summary:
      "Rather than flying hands-off P65 automatic vertical landing, Apollo 11 entered P66 via GUILDENSTERN (R13) when ATT HOLD or the ROD switch was clicked. P66 ran a 1 Hz throttle servo (RODCOMP) holding commanded vertical sink rate in +/-1 ft/s steps while the Commander tilted manually with the ACA.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-001", "REF-A11-002"]
  },
  {
    id: "touchdown-p68",
    title: "CONTACT LIGHT, ENGINE STOP & P68",
    bookPath: "book/14 - Landing on the Moon/Touchdown Engine Shutdown and Transcript Correlation.md",
    summary:
      "LANDING_ANALOG_DISPLAYS (R10) drove the cockpit tape meter and X-pointer at 4 Hz. When a 67-inch lunar-contact probe touched regolith, the blue CONTACT LIGHT lit; Armstrong pressed ENGINE STOP ~1 s later and entered V37E 68E (P68 LANDJUNK) to lock a 5-degree RCS deadband and display V06N43 coordinates.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-001"]
  },
  {
    id: "alarm-overview",
    title: "Apollo 11 1201/1202 Alarms Overview",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/Chapter 15 - The Apollo 11 Computer Alarms.md",
    summary:
      "Five Executive overflow alarms (four 1202s, one 1201) struck Eagle during P63/P64. Contrary to myth, Buzz Aldrin left the Rendezvous Radar in SLEW intentionally per checklist, and the LGC did not crash: BAILOUT software restarts preserved guidance while shedding low-priority display work.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-NASA-002", "REF-A11-001", "REF-A11-003"]
  },
  {
    id: "cycle-stealing",
    title: "Rendezvous Radar CDU 800 Hz Cycle Stealing",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/Rendezvous Radar CDU 800 Hz Cycle Stealing.md",
    summary:
      "An unlocked 800 Hz AC phase mismatch between the Rendezvous Radar power supply and the AGC reference caused RR Coupling Data Units (CDUT/CDUS) in SLEW mode to inject ~12,800 spurious PINC/MINC counter increments per second (~15% CPU cycle stealing), pushing peak 2 s SERVICER cycles past 100%.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-003"]
  },
  {
    id: "alarm-1201-1202",
    title: "1201 (NO VAC) vs 1202 (NO CORE SETS)",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion.md",
    summary:
      "Luminary099 EXECUTIVE.agc allocated jobs from static pools in unswitched erasable core: 5 interpretive Vector Accumulator areas (VAC1USE–VAC5USE) and 7 dynamic Core Sets (NO.CORES = 7). Exhausting VAC areas raised 01201 (FINDVAC2); exhausting Core Sets raised 01202 (NOVAC2/NEXTCORE).",
    references: ["REF-AGC-002", "REF-A11-003", "REF-NASA-001"]
  },
  {
    id: "bailout-restart",
    title: "BAILOUT Restart & PHASE Recovery",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/BAILOUT Restart Preserved and Dropped Work.md",
    summary:
      "On 1201/1202 overflow, BAILOUT1 recorded the octal code in FAILREG, lit PROG and RESTART, cleared the Executive/Waitlist via WHIMPER -> ENEMA, and called GOPROG3 to re-spawn PHASE-checkpointed SERVICER, LUNLAND, and DAP loops within milliseconds while dropping non-essential display jobs.",
    references: ["REF-AGC-002", "REF-A11-003", "REF-NASA-001"]
  },
  {
    id: "ground-go",
    title: "MOCR GO Call (Bales, Garman, Kranz)",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/Ground Call Bales Garman and Modern Backpressure.md",
    summary:
      "Informed by a July 5 simulation debrief and Jack Garman's pre-built alarm table, GUIDO Steve Bales verified from telemetry that SERVICER and guidance were still converging, allowing Flight Director Gene Kranz and CAPCOM to call GO as long as 1201/1202 restarts remained intermittent.",
    references: ["REF-NASA-001", "REF-NASA-002", "REF-A11-001", "REF-A11-003"]
  },
  {
    id: "dsky-workflows",
    title: "DSKY Workflows (V37, V05N09, RSET, KEY REL)",
    bookPath: "book/11 - Human Computer Interface/Astronaut DSKY Workflows and Human Factors.md",
    summary:
      "Canonical lunar landing DSKY sequences include V37E 63E to initiate braking, V16N68E to monitor slant range, TTF, and DELTAH, and V05N09E -> RSET -> KEY REL to inspect FAILREG, extinguish PROG/RESTART, and release DSPLOCK back to background guidance displays.",
    references: ["REF-AGC-002", "REF-HCI-001", "REF-HCI-002", "REF-NASA-001"]
  },
  {
    id: "dsky-verbs-nouns",
    title: "Verbs, Nouns, Programs & Status Lamps",
    bookPath: "book/11 - Human Computer Interface/Verbs Nouns Programs and Status Lamps.md",
    summary:
      "PINBALL uses an imperative Verb (action) + Noun (data) syntax: V05 displays octal triplets, V06/V16 display/monitor scaled decimal registers, V35 tests lamps, V37 dispatches Major Modes, and V57 permits Landing Radar updates. Fourteen lamps report hardware, interrupt, and alarm state.",
    references: ["REF-AGC-002", "REF-HCI-001", "REF-HCI-002"]
  },
  {
    id: "dsky-ref",
    title: "DSKY Verbs, Nouns & Programs Reference",
    bookPath: "book/36 - Technical Reference/DSKY Verbs Nouns and Programs Reference.md",
    summary:
      "Verified reference table of Luminary099 regular and extended Verbs (V05, V06, V16, V35, V37, V57), landing Nouns (N09 FAILREG, N43 lat/lon/alt, N60 P66 terminal, N64 P64 LPD, N68 P63 range/TTF/DELTAH), and Major Mode programs (P00, P63–P68).",
    references: ["REF-AGC-001", "REF-AGC-002"]
  },
  {
    id: "alarm-codes-ref",
    title: "AGC Alarm Codes Reference",
    bookPath: "book/36 - Technical Reference/AGC Alarm Codes Reference.md",
    summary:
      "Complete Luminary099 and Comanche055 alarm taxonomy distinguishing non-abortive warnings, BAILOUT software restarts (01201 NO VAC, 01202 NO CORE SETS, 01203 WAITLIST, 02000 DAP), priority alarms, and POODOO aborts to P00.",
    references: ["REF-AGC-001", "REF-AGC-002"]
  },
  {
    id: "dap-overview",
    title: "LM Digital Autopilot (DAP) & T5RUPT",
    bookPath: "book/13 - Flight Control/Digital Autopilot Architecture Overview.md",
    summary:
      "Unlike 2 s Executive guidance loops, the LM Digital Autopilot executed inside high-priority T5RUPT (100 ms cadence) and T6RUPT (0.625 ms jet pulse timing), estimating body rates from IMU gimbal angles and known jet torques via a constant-gain Kalman-style observer without PGNCS rate gyros.",
    references: ["REF-AGC-002", "REF-GNC-002"]
  },
  {
    id: "rcs-phase-plane",
    title: "RCS Phase-Plane Attitude & Jet Selection",
    bookPath: "book/13 - Flight Control/RCS Phase-Plane Attitude and Jet Selection.md",
    summary:
      "TJETLAW controlled the LM's sixteen 100-lbf on-off RCS thrusters in the (e, edot) phase plane using parabolic switching boundaries and a +/-0.5 deg (tight) or +/-5 deg (wide) deadband coast corridor, preventing limit-cycle chatter and conserving hypergolic RCS propellant.",
    references: ["REF-AGC-002", "REF-GNC-002"]
  },
  {
    id: "apollo11-descent",
    title: "Apollo 11 Powered Descent Chronology",
    bookPath: "book/31 - Missions/Apollo 11 Powered Descent.md",
    summary:
      "Timeline of Eagle's July 20, 1969 descent: P63 PDI at 102:33:05 GET, Landing Radar lock and V57E, five 1202/1201 alarms, P64 pitchover showing West Crater in the LPD, Armstrong's P66 flyover, the 30-second low-fuel warning, and CONTACT LIGHT at 102:45:40 GET.",
    references: ["REF-NASA-001", "REF-DOC-005"]
  },
  {
    id: "apollo11-alarms",
    title: "Apollo 11 1201 & 1202 Historical Event",
    bookPath: "book/31 - Missions/Apollo 11 1201 and 1202 Alarms.md",
    summary:
      "Historical reconstruction of Apollo 11's four 1202 alarms and one 1201 alarm, correlating MSC-00171 telemetry timestamps with Luminary099 EXECUTIVE.agc and ALARM_AND_ABORT.agc to explain why neither memory capacity nor PGNCS navigation failed.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-DOC-005"]
  }
];

const TOPIC_BY_ID: ReadonlyMap<string, BookTopic> = new Map(
  BOOK_TOPICS.map((topic) => [topic.id, topic])
);

// Build a static fallback index from all BOOK_TOPICS stems & known aliases
// so [[Wikilinks]] still resolve even when served without /api/book-index.
const STATIC_STEM_FALLBACK: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  for (const topic of BOOK_TOPICS) {
    const filename = topic.bookPath.split("/").pop() ?? "";
    const stem = filename.replace(/\.md$/i, "");
    if (stem) {
      map.set(stem.toLowerCase(), topic.bookPath);
    }
    map.set(topic.title.toLowerCase(), topic.bookPath);
    map.set(topic.id.toLowerCase(), topic.bookPath);
  }
  const aliases: Array<[string, string]> = [
    ["chapter 14", "book/14 - Landing on the Moon/Chapter 14 - Landing on the Moon.md"],
    ["chapter 15", "book/15 - The Apollo 11 Computer Alarms/Chapter 15 - The Apollo 11 Computer Alarms.md"],
    ["lpd", "book/35 - Glossary/Landing Point Designator.md"],
    ["p63 braking phase", "book/14 - Landing on the Moon/P63 Braking Phase Guidance.md"],
    ["p64 approach phase", "book/14 - Landing on the Moon/P64 Approach Phase and Landing Point Designator.md"],
    ["p65 vs p66 on apollo 11", "book/14 - Landing on the Moon/P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11.md"],
    ["apollo 11 touchdown", "book/14 - Landing on the Moon/Touchdown Engine Shutdown and Transcript Correlation.md"],
    ["p68 landing confirmation", "book/14 - Landing on the Moon/Touchdown Engine Shutdown and Transcript Correlation.md"],
    ["800 hz cycle stealing", "book/15 - The Apollo 11 Computer Alarms/Rendezvous Radar CDU 800 Hz Cycle Stealing.md"],
    ["alarm 1201 vs 1202", "book/15 - The Apollo 11 Computer Alarms/Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion.md"],
    ["bailout restart behavior", "book/15 - The Apollo 11 Computer Alarms/BAILOUT Restart Preserved and Dropped Work.md"],
    ["bales and garman call", "book/15 - The Apollo 11 Computer Alarms/Ground Call Bales Garman and Modern Backpressure.md"],
    ["dsky workflows", "book/11 - Human Computer Interface/Astronaut DSKY Workflows and Human Factors.md"],
    ["agc verbs and nouns", "book/11 - Human Computer Interface/Verbs Nouns Programs and Status Lamps.md"],
    ["dsky verbs nouns programs", "book/36 - Technical Reference/DSKY Verbs Nouns and Programs Reference.md"],
    ["agc alarm codes", "book/36 - Technical Reference/AGC Alarm Codes Reference.md"],
    ["agc digital autopilot", "book/13 - Flight Control/Digital Autopilot Architecture Overview.md"],
    ["rcs phase plane", "book/13 - Flight Control/RCS Phase-Plane Attitude and Jet Selection.md"],
    ["eagle powered descent", "book/31 - Missions/Apollo 11 Powered Descent.md"],
    ["1201 and 1202 alarms", "book/31 - Missions/Apollo 11 1201 and 1202 Alarms.md"]
  ];
  for (const [alias, path] of aliases) {
    if (!map.has(alias)) {
      map.set(alias, path);
    }
  }
  return map;
})();

const MODE_TOPIC_IDS: Record<GuidanceMode, readonly string[]> = {
  P00: ["dsky-workflows", "dsky-verbs-nouns", "dsky-ref", "descent-overview"],
  P63: ["p63-braking", "pdi-radar", "descent-overview", "dsky-workflows", "apollo11-descent"],
  P64: ["p64-lpd", "lpd-glossary", "descent-overview", "dsky-ref", "apollo11-descent"],
  P65: ["p66-rod", "descent-overview", "dap-overview", "rcs-phase-plane"],
  P66: ["p66-rod", "dap-overview", "rcs-phase-plane", "touchdown-p68", "dsky-ref"],
  P67: ["p66-rod", "dap-overview", "rcs-phase-plane", "dsky-workflows"],
  P68: ["touchdown-p68", "apollo11-descent", "dsky-ref", "descent-overview"]
};

const EVENT_TOPIC_IDS: Record<string, readonly string[]> = {
  // Executive alarms
  ALARM_1201: ["alarm-1201-1202", "alarm-overview", "bailout-restart", "alarm-codes-ref", "apollo11-alarms"],
  "01201": ["alarm-1201-1202", "alarm-overview", "bailout-restart", "alarm-codes-ref", "apollo11-alarms"],
  "1201": ["alarm-1201-1202", "alarm-overview", "bailout-restart", "alarm-codes-ref", "apollo11-alarms"],
  ALARM_1202: ["alarm-1201-1202", "cycle-stealing", "bailout-restart", "ground-go", "alarm-codes-ref", "apollo11-alarms"],
  "01202": ["alarm-1201-1202", "cycle-stealing", "bailout-restart", "ground-go", "alarm-codes-ref", "apollo11-alarms"],
  "1202": ["alarm-1201-1202", "cycle-stealing", "bailout-restart", "ground-go", "alarm-codes-ref", "apollo11-alarms"],
  "a11-1202-1": ["alarm-1201-1202", "cycle-stealing", "alarm-overview", "bailout-restart"],
  "a11-1202-1-go": ["ground-go", "dsky-workflows", "bailout-restart"],
  "a11-1202-2": ["cycle-stealing", "alarm-1201-1202", "apollo11-alarms"],
  "a11-1201": ["alarm-1201-1202", "bailout-restart", "alarm-codes-ref"],
  "a11-1202-3": ["bailout-restart", "ground-go", "apollo11-alarms"],

  // Radar & DSKY
  LR_LOCK: ["pdi-radar", "dsky-workflows", "dsky-ref"],
  "a11-lr-lock": ["pdi-radar", "dsky-workflows", "apollo11-descent"],
  V57: ["pdi-radar", "dsky-verbs-nouns", "dsky-ref"],
  V57E: ["pdi-radar", "dsky-verbs-nouns", "dsky-ref"],
  V05N09: ["dsky-workflows", "alarm-codes-ref", "bailout-restart"],
  V06N64: ["p64-lpd", "lpd-glossary", "dsky-ref"],
  V16N68: ["pdi-radar", "dsky-workflows", "dsky-ref"],
  V37E: ["dsky-workflows", "dsky-verbs-nouns", "descent-overview"],
  RSET: ["dsky-workflows", "dsky-verbs-nouns"],
  "KEY REL": ["dsky-workflows", "dsky-verbs-nouns"],

  // Guidance, controls & touchdown
  LPD: ["p64-lpd", "lpd-glossary"],
  REDESIG: ["p64-lpd", "lpd-glossary"],
  ROD: ["p66-rod", "dap-overview"],
  ATT_HOLD: ["p66-rod", "dap-overview", "rcs-phase-plane"],
  AUTO_THROTTLE_FAULT: ["p66-rod", "p63-braking", "dap-overview"],
  "s4-fault": ["p66-rod", "p63-braking", "dap-overview"],
  CONTACT_LIGHT: ["touchdown-p68", "apollo11-descent"],
  ENGINE_STOP: ["touchdown-p68", "apollo11-descent"],
  LOW_LEVEL: ["apollo11-descent", "p66-rod", "touchdown-p68"],
  BINGO: ["apollo11-descent", "p66-rod", "touchdown-p68"],
  "bingo-30": ["apollo11-descent", "p66-rod", "touchdown-p68"],
  RCS: ["rcs-phase-plane", "dap-overview"],
  DAP: ["dap-overview", "rcs-phase-plane"]
};

export function getBookTopic(id: string): BookTopic | undefined {
  return TOPIC_BY_ID.get(id);
}

export function getTopicsForMode(mode: GuidanceMode): BookTopic[] {
  const ids = MODE_TOPIC_IDS[mode] ?? MODE_TOPIC_IDS.P63;
  const result: BookTopic[] = [];
  for (const id of ids) {
    const topic = TOPIC_BY_ID.get(id);
    if (topic) result.push(topic);
  }
  return result;
}

export function getTopicsForEvent(eventId: string): BookTopic[] {
  const seen = new Set<string>();
  const result: BookTopic[] = [];

  const pushId = (id: string): void => {
    if (seen.has(id)) return;
    const topic = TOPIC_BY_ID.get(id);
    if (topic) {
      seen.add(id);
      result.push(topic);
    }
  };

  pushId(eventId);

  const mapped = EVENT_TOPIC_IDS[eventId] ?? EVENT_TOPIC_IDS[eventId.toUpperCase()];
  if (mapped) {
    for (const id of mapped) {
      pushId(id);
    }
  }

  return result;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function stripYamlFrontmatter(rawMd: string): string {
  const normalized = rawMd.replace(/\r\n?/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return normalized;
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx !== -1) {
    return normalized.slice(endIdx + 5).replace(/^\n+/, "");
  }
  if (normalized.endsWith("\n---")) {
    return "";
  }
  return normalized;
}

export function resolveBookWikilink(
  rawTarget: string,
  stemIndex: Record<string, string>
): string | null {
  const withoutHeading = rawTarget.split("#")[0].trim();
  if (!withoutHeading) return null;

  if (Object.prototype.hasOwnProperty.call(stemIndex, withoutHeading)) {
    return stemIndex[withoutHeading];
  }

  const normalizedStem = withoutHeading.replace(/\.md$/i, "");
  if (Object.prototype.hasOwnProperty.call(stemIndex, normalizedStem)) {
    return stemIndex[normalizedStem];
  }

  const lower = normalizedStem.toLowerCase();
  for (const [k, v] of Object.entries(stemIndex)) {
    if (k.toLowerCase() === lower) {
      return v;
    }
  }

  const fallback = STATIC_STEM_FALLBACK.get(lower);
  return fallback ?? null;
}

function resolveRelativeMarkdownPath(currentBookPath: string, relHref: string): string | null {
  const cleanHref = relHref.split("#")[0].trim();
  if (!cleanHref.toLowerCase().endsWith(".md")) {
    return null;
  }

  const baseParts = currentBookPath.split("/").slice(0, -1);
  const relParts = cleanHref.split("/");
  const stack = [...baseParts];
  for (const part of relParts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (stack.length === 0) return null;
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  const resolved = stack.join("/");
  return resolved.startsWith("book/") ? resolved : null;
}

function isSafeExternalOrRepoHref(href: string): boolean {
  // Reject any ASCII C0/DEL control characters outright (prevents \u0001-\u001f scheme bypasses)
  if (/[\u0000-\u001f\u007f]/.test(href)) {
    return false;
  }

  // Strip ASCII whitespace/control characters and decode basic HTML entities before scheme inspection
  const compact = href.replace(/[\u0000-\u0020\u007f]+/g, "").toLowerCase();
  const entityNormalized = compact
    .replace(/&#x([0-9a-f]+);?/gi, (_m, hex: string) =>
      String.fromCharCode(parseInt(hex, 16) || 0)
    )
    .replace(/&#([0-9]+);?/g, (_m, dec: string) =>
      String.fromCharCode(parseInt(dec, 10) || 0)
    )
    .replace(/[\u0000-\u0020\u007f]+/g, "")
    .toLowerCase();

  for (const candidate of [compact, entityNormalized]) {
    if (
      candidate.startsWith("javascript:") ||
      candidate.startsWith("vbscript:") ||
      candidate.startsWith("data:") ||
      candidate.startsWith("file:")
    ) {
      return false;
    }
  }

  // Allow relative paths (no scheme before '/', '?', '#'), fragment links, or explicit http(s) URLs
  const beforePath = compact.split(/[/?#]/, 1)[0] ?? "";
  const schemeMatch = /^([a-z][a-z0-9+.-]*):/i.exec(beforePath);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    return scheme === "http" || scheme === "https";
  }

  return true;
}

function renderInlineMarkdown(
  rawText: string,
  stemIndex: Record<string, string>,
  currentBookPath: string
): string {
  // Strip any NUL bytes from untrusted markdown so internal token markers cannot be forged
  const sanitizedInput = rawText.replaceAll("\u0000", "");

  // Stash inline code spans first so wikilinks/emphasis inside `...` are never mangled
  const codeSpans: string[] = [];
  let text = sanitizedInput.replace(/`([^`]+)`/g, (_match, code: string) => {
    const idx = codeSpans.length;
    codeSpans.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  // Stash tokens for embeds, wikilinks, and markdown links so HTML escaping runs safely on surrounding text
  const tokens: string[] = [];
  const stash = (html: string): string => {
    const idx = tokens.length;
    tokens.push(html);
    return `\u0000TOK${idx}\u0000`;
  };

  // Obsidian image/diagram embeds: ![[file.ext|size]]
  text = text.replace(/!\[\[([^\]]+)\]\]/g, (_match, inner: string) => {
    const [targetRaw, specRaw] = inner.split("|");
    const target = (targetRaw ?? "").trim();
    const spec = (specRaw ?? "").trim();
    const resolved =
      resolveBookWikilink(target, stemIndex) ??
      (target.toLowerCase().endsWith(".svg")
        ? `book/91 - Diagrams/${target}`
        : /\.(png|jpe?g|webp|gif)$/i.test(target)
          ? `book/90 - Images/${target}`
          : null);
    if (resolved && /\.(svg|png|jpe?g|webp|gif)$/i.test(resolved)) {
      const encodedSrc = "../" + resolved.split("/").map(encodeURIComponent).join("/");
      const widthAttr = /^\d+$/.test(spec) ? ` style="max-width:${spec}px"` : "";
      return stash(
        `<figure class="book-figure"><img class="book-img" src="${escapeHtml(encodedSrc)}" alt="${escapeHtml(target)}" loading="lazy"${widthAttr} /></figure>`
      );
    }
    return stash(`<span class="book-embed">[Embed: ${escapeHtml(target)}]</span>`);
  });

  // Obsidian wikilinks: [[Target|Alias]] or [[Target]]
  text = text.replace(/\[\[([^\]]+)\]\]/g, (_match, inner: string) => {
    const pipeIdx = inner.indexOf("|");
    const rawTarget = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
    const rawAlias = (pipeIdx >= 0 ? inner.slice(pipeIdx + 1) : rawTarget.split("#")[0]).trim();
    const label = escapeHtml(rawAlias || rawTarget);
    const resolved = resolveBookWikilink(rawTarget, stemIndex);
    if (resolved) {
      return stash(
        `<a href="#" class="book-wikilink" data-book-path="${escapeHtml(resolved)}">${label}</a>`
      );
    }
    return stash(`<span class="book-wikilink-unresolved">${label}</span>`);
  });

  // Standard Markdown links: [label](href)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, rawLabel: string, rawHref: string) => {
    const label = escapeHtml(rawLabel);
    if (!isSafeExternalOrRepoHref(rawHref)) {
      return stash(`<span>${label}</span>`);
    }
    const bookRel = resolveRelativeMarkdownPath(currentBookPath, rawHref);
    if (bookRel) {
      return stash(
        `<a href="#" class="book-wikilink" data-book-path="${escapeHtml(bookRel)}">${label}</a>`
      );
    }
    if (rawHref.startsWith("../") || rawHref.startsWith("./")) {
      return stash(
        `<span class="book-ref-file" title="${escapeHtml(rawHref)}">${label}</span>`
      );
    }
    return stash(
      `<a href="${escapeHtml(rawHref)}" class="book-ext-link" target="_blank" rel="noopener noreferrer">${label}</a>`
    );
  });

  // Escape remaining plain text
  let html = escapeHtml(text);

  // Emphasis and strikethrough
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  html = html.replace(/~~([^~]+)~~/g, "<del>$1</del>");

  // Restore tokens and inline code spans
  html = html.replace(/\u0000TOK(\d+)\u0000/g, (_m, i: string) => tokens[Number(i)] ?? "");
  html = html.replace(/\u0000CODE(\d+)\u0000/g, (_m, i: string) => codeSpans[Number(i)] ?? "");

  return html;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|") || !trimmed.includes("-")) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

export function renderBookMarkdown(
  rawMd: string,
  stemIndex: Record<string, string>,
  currentBookPath: string
): string {
  const body = stripYamlFrontmatter(rawMd);
  const lines = body.split("\n");
  const out: string[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code blocks
    const fenceMatch = /^```([^\s`]*)/.exec(trimmed);
    if (fenceMatch) {
      const lang = fenceMatch[1].toLowerCase();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : "";
      out.push(`<pre class="book-code"><code${cls}>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      out.push("<hr />");
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInlineMarkdown(headingMatch[2], stemIndex, currentBookPath);
      out.push(`<h${level}>${content}</h${level}>`);
      i += 1;
      continue;
    }

    // Blockquotes / Obsidian callouts
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      let calloutBadge = "";
      if (quoteLines.length > 0) {
        const calloutMatch = /^\[!([A-Z]+)\]\s*(.*)$/.exec(quoteLines[0]);
        if (calloutMatch) {
          calloutBadge = `<div class="book-callout-title">${escapeHtml(calloutMatch[1])}</div>`;
          if (calloutMatch[2]) {
            quoteLines[0] = calloutMatch[2];
          } else {
            quoteLines.shift();
          }
        }
      }
      const innerHtml = quoteLines
        .map((ql) => renderInlineMarkdown(ql, stemIndex, currentBookPath))
        .join("<br />");
      out.push(`<blockquote class="book-quote">${calloutBadge}${innerHtml}</blockquote>`);
      continue;
    }

    // Markdown tables
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const thHtml = headers
        .map((h) => `<th>${renderInlineMarkdown(h, stemIndex, currentBookPath)}</th>`)
        .join("");
      const bodyHtml = rows
        .map((row) => {
          const tds = headers
            .map((_, idx) => `<td>${renderInlineMarkdown(row[idx] ?? "", stemIndex, currentBookPath)}</td>`)
            .join("");
          return `<tr>${tds}</tr>`;
        })
        .join("");
      out.push(
        `<table class="book-table"><thead><tr>${thHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>`
      );
      continue;
    }

    // Unordered / Ordered lists
    const ulMatch = /^[-*+]\s+(.+)$/.exec(trimmed);
    const olMatch = /^\d+\.\s+(.+)$/.exec(trimmed);
    if (ulMatch || olMatch) {
      const isOrdered = Boolean(olMatch);
      const tag = isOrdered ? "ol" : "ul";
      const items: string[] = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = isOrdered ? /^\d+\.\s+(.+)$/.exec(cur) : /^[-*+]\s+(.+)$/.exec(cur);
        if (!m) break;
        items.push(`<li>${renderInlineMarkdown(m[1], stemIndex, currentBookPath)}</li>`);
        i += 1;
      }
      out.push(`<${tag} class="book-list">${items.join("")}</${tag}>`);
      continue;
    }

    // Paragraph (consume consecutive plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const curTrim = lines[i].trim();
      if (
        !curTrim ||
        curTrim.startsWith("```") ||
        curTrim.startsWith(">") ||
        /^#{1,6}\s+/.test(curTrim) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(curTrim) ||
        /^[-*+]\s+/.test(curTrim) ||
        /^\d+\.\s+/.test(curTrim) ||
        (curTrim.includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(curTrim);
      i += 1;
    }
    const paraHtml = renderInlineMarkdown(paraLines.join(" "), stemIndex, currentBookPath);
    out.push(`<p>${paraHtml}</p>`);
  }

  return out.join("\n");
}
