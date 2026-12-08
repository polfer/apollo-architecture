#!/usr/bin/env node
/**
 * Zero-dependency static HTML site generator for The Architecture of Apollo.
 *
 * Compiles the standalone Obsidian vault (`book/`) into a clean, browsable
 * static HTML book alongside the playable 3D Lunar Module simulator (`sim/`)
 * and raw `book/` assets for GitHub Pages (`.nojekyll`).
 *
 * Usage:
 *   node tools/build_pages.mjs [--out _site] [--repo-url https://github.com/polfer/apollo-architecture]
 */

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const BOOK_ROOT = path.join(REPO_ROOT, "book");
const SIM_ROOT = path.join(REPO_ROOT, "sim");

const DEFAULT_REPO_URL = "https://github.com/polfer/apollo-architecture";
const DEFAULT_OUT_DIR = path.join(REPO_ROOT, "_site");

function parseArgs(argv) {
  let outDir = DEFAULT_OUT_DIR;
  let repoUrl = DEFAULT_REPO_URL;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--out" && argv[i + 1]) {
      outDir = path.resolve(REPO_ROOT, argv[i + 1]);
      i += 1;
    } else if (argv[i] === "--repo-url" && argv[i + 1]) {
      repoUrl = argv[i + 1].replace(/\/+$/, "");
      i += 1;
    }
  }
  return { outDir, repoUrl };
}

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function encodePosixPath(posixPath) {
  return posixPath
    .split("/")
    .map((seg) => (seg === "." || seg === ".." || seg === "" ? seg : encodeURIComponent(seg)))
    .join("/");
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/&[a-z0-9#]+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { meta: {}, body: normalized };
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    return { meta: {}, body: normalized };
  }
  const fmText = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5);
  const meta = {};
  let currentKey = null;

  for (const line of fmText.split("\n")) {
    const listMatch = /^\s+-\s+(.*)$/.exec(line);
    if (listMatch && currentKey) {
      if (!Array.isArray(meta[currentKey])) {
        meta[currentKey] = [];
      }
      meta[currentKey].push(stripQuotes(listMatch[1].trim()));
      continue;
    }
    const kvMatch = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (kvMatch) {
      currentKey = kvMatch[1];
      const rawVal = kvMatch[2].trim();
      if (rawVal === "" || rawVal === "[]") {
        meta[currentKey] = rawVal === "[]" ? [] : "";
      } else if (rawVal === "null") {
        meta[currentKey] = null;
      } else {
        meta[currentKey] = stripQuotes(rawVal);
      }
    }
  }
  return { meta, body };
}

function stripQuotes(s) {
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function walkFiles(rootDir, { skipHidden = true } = {}) {
  const results = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (skipHidden && entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        results.push(full);
      }
    }
  };
  walk(rootDir);
  return results.sort();
}

function relativeHref(fromPagePosix, toTargetPosix) {
  const fromDir = path.posix.dirname(fromPagePosix);
  let rel = path.posix.relative(fromDir, toTargetPosix);
  if (!rel || rel === "") rel = path.posix.basename(toTargetPosix);
  return encodePosixPath(rel);
}

function classifySectionGroup(sectionName) {
  const m = /^(\d{2})\s*-/.exec(sectionName);
  if (!m) return "Other";
  const n = Number(m[1]);
  if (n === 0) return "Start Here";
  if (n >= 1 && n <= 20) return "Book Chapters (01–20)";
  if (n >= 30 && n <= 36) return "Knowledge Graph (30–36)";
  if (n >= 40 && n <= 44) return "Sources, Code & Labs (40–44)";
  return "References & Project Info (92–99)";
}

function renderMarkdown(body, ctx) {
  const { currentPagePosix, currentBookRelPosix, noteLookup, assetLookup, repoUrl } = ctx;
  const lines = body.split("\n");
  const out = [];
  let hasMermaid = false;

  const renderInline = (rawText) => {
    const codeTokens = [];
    let text = rawText.replace(/`([^`\n]+)`/g, (_m, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${escapeHtml(code)}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    const htmlTokens = [];
    const stash = (html) => {
      const idx = htmlTokens.length;
      htmlTokens.push(html);
      return `\u0000TOK${idx}\u0000`;
    };

    // 1. Obsidian embeds: ![[Filename.ext|width]]
    text = text.replace(/!\[\[([^\]]+)\]\]/g, (_m, inner) => {
      const [rawTarget, rawPipe] = inner.split("|");
      const target = rawTarget.trim();
      const assetBookRel =
        assetLookup.get(target) ??
        assetLookup.get(path.posix.basename(target)) ??
        assetLookup.get(target.toLowerCase());
      if (!assetBookRel) {
        return stash(`<span class="unresolved-embed">[Missing asset: ${escapeHtml(target)}]</span>`);
      }
      if (assetBookRel.toLowerCase().endsWith(".mmd")) {
        hasMermaid = true;
        const mmdSrc = readFileSync(path.join(BOOK_ROOT, assetBookRel), "utf-8").trim();
        return stash(`<div class="mermaid">${escapeHtml(mmdSrc)}</div>`);
      }
      const href = relativeHref(currentPagePosix, `book/${assetBookRel}`);
      const widthNum = rawPipe && /^\d+$/.test(rawPipe.trim()) ? Number(rawPipe.trim()) : null;
      const styleAttr = widthNum ? ` style="max-width: min(100%, ${widthNum}px);"` : "";
      const alt = escapeHtml(path.posix.basename(target).replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      return stash(
        `<figure class="media-embed"><img src="${href}" alt="${alt}" loading="lazy"${styleAttr} /></figure>`
      );
    });

    // 2. Obsidian wikilinks: [[Target#Heading|Label]]
    text = text.replace(/\[\[([^\]]+)\]\]/g, (_m, inner) => {
      const [rawTarget, rawAlias] = inner.split("|");
      const [stemPart, headingPart] = rawTarget.split("#");
      const stem = stemPart.trim();
      const heading = headingPart ? headingPart.trim() : "";
      const label = (rawAlias ? rawAlias.trim() : stem || heading) || rawTarget.trim();

      if (!stem && heading) {
        return stash(`<a href="#${escapeHtml(slugifyHeading(heading))}">${escapeHtml(label)}</a>`);
      }

      const targetNote =
        noteLookup.get(stem) ??
        noteLookup.get(stem.toLowerCase());

      if (!targetNote) {
        return stash(`<span class="unresolved-link">${escapeHtml(label)}</span>`);
      }
      let href = relativeHref(currentPagePosix, targetNote.pagePosix);
      if (heading) {
        href += `#${slugifyHeading(heading)}`;
      }
      return stash(`<a href="${href}">${escapeHtml(label)}</a>`);
    });

    // 3. Standard Markdown links: [label](target)
    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_m, label, rawTarget) => {
      const target = rawTarget.trim();
      if (/^https?:\/\//i.test(target)) {
        return stash(
          `<a href="${escapeHtml(target)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`
        );
      }
      if (target.startsWith("#")) {
        return stash(`<a href="${escapeHtml(target)}">${escapeHtml(label)}</a>`);
      }
      if (/^(mailto:|tel:)/i.test(target)) {
        return stash(`<a href="${escapeHtml(target)}">${escapeHtml(label)}</a>`);
      }

      const [pathOnly, anchorPart] = target.split("#");
      let decodedPath;
      try {
        decodedPath = decodeURIComponent(pathOnly);
      } catch {
        decodedPath = pathOnly;
      }

      const currentRepoPosix = `book/${currentBookRelPosix}`;
      const resolvedRepoPosix = path.posix.normalize(
        path.posix.join(path.posix.dirname(currentRepoPosix), decodedPath)
      );

      // Links outside book/ (e.g., reference/..., LICENSE.md, README.md, AGENTS.md, CHANGELOG.md) -> GitHub blob
      if (!resolvedRepoPosix.startsWith("book/")) {
        const ghHref = `${repoUrl}/blob/main/${encodePosixPath(resolvedRepoPosix)}${anchorPart ? `#${anchorPart}` : ""}`;
        return stash(
          `<a href="${ghHref}" class="external-ref-link" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`
        );
      }

      const bookSubpath = resolvedRepoPosix.slice("book/".length);
      if (bookSubpath.toLowerCase().endsWith(".md")) {
        const stem = path.posix.basename(bookSubpath, ".md");
        const targetNote = noteLookup.get(stem) ?? noteLookup.get(stem.toLowerCase());
        if (targetNote) {
          let href = relativeHref(currentPagePosix, targetNote.pagePosix);
          if (anchorPart) href += `#${anchorPart}`;
          return stash(`<a href="${href}">${escapeHtml(label)}</a>`);
        }
      }

      // Raw files inside book/ (e.g., book/42 - Modern Code Examples/python/agc_math.py or images)
      const rawHref = relativeHref(currentPagePosix, resolvedRepoPosix);
      return stash(`<a href="${rawHref}">${escapeHtml(label)}</a>`);
    });

    // 4. Bare https:// URLs
    text = text.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (_m, lead, url) => {
      const cleaned = url.replace(/[.,;:!?]+$/, "");
      const trailing = url.slice(cleaned.length);
      return `${lead}${stash(
        `<a href="${escapeHtml(cleaned)}" target="_blank" rel="noopener noreferrer">${escapeHtml(cleaned)}</a>`
      )}${trailing}`;
    });

    // Escape remaining plain text
    let html = escapeHtml(text);

    // Inline formatting
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
    html = html.replace(/~~([^~]+)~~/g, "<del>$1</del>");

    // Restore tokens
    html = html.replace(/\u0000TOK(\d+)\u0000/g, (_m, i) => htmlTokens[Number(i)] ?? "");
    html = html.replace(/\u0000CODE(\d+)\u0000/g, (_m, i) => codeTokens[Number(i)] ?? "");

    return html;
  };

  const splitTableRow = (line) =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

  const isTableSep = (line) => {
    const t = line.trim();
    if (!t.includes("|") || !t.includes("-")) return false;
    const cells = splitTableRow(t);
    return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code blocks (including Mermaid)
    const fenceMatch = /^(`{3,})([^\s`]*)/.exec(trimmed);
    if (fenceMatch) {
      const fenceTicks = fenceMatch[1];
      const lang = fenceMatch[2].toLowerCase();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(fenceTicks)) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const content = codeLines.join("\n");
      if (lang === "mermaid") {
        hasMermaid = true;
        out.push(`<div class="mermaid">${escapeHtml(content)}</div>`);
      } else {
        const cls = lang ? ` class="language-${escapeHtml(lang)}"` : "";
        out.push(`<pre class="code-block"><code${cls}>${escapeHtml(content)}</code></pre>`);
      }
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
      const rawHeading = headingMatch[2].trim();
      const id = slugifyHeading(rawHeading);
      out.push(`<h${level} id="${escapeHtml(id)}">${renderInline(rawHeading)}</h${level}>`);
      i += 1;
      continue;
    }

    // Blockquotes / Obsidian callouts
    if (trimmed.startsWith(">")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      let calloutType = null;
      let calloutTitle = "";
      if (qLines.length > 0) {
        const cm = /^\[!([A-Za-z]+)\][+-]?\s*(.*)$/.exec(qLines[0]);
        if (cm) {
          calloutType = cm[1].toLowerCase();
          calloutTitle = cm[2].trim() || cm[1].toUpperCase();
          qLines.shift();
        }
      }
      const bodyHtml = qLines
        .filter((ql, idx) => ql !== "" || idx > 0)
        .map((ql) => (ql === "" ? "<br />" : `<p>${renderInline(ql)}</p>`))
        .join("\n");

      if (calloutType) {
        out.push(
          `<aside class="callout callout-${escapeHtml(calloutType)}">` +
            `<div class="callout-title">${escapeHtml(calloutTitle)}</div>` +
            `<div class="callout-body">${bodyHtml}</div>` +
            `</aside>`
        );
      } else {
        out.push(`<blockquote>${bodyHtml}</blockquote>`);
      }
      continue;
    }

    // Tables
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const thHtml = headers.map((h) => `<th>${renderInline(h)}</th>`).join("");
      const trHtml = rows
        .map((row) => {
          const tds = headers.map((_, idx) => `<td>${renderInline(row[idx] ?? "")}</td>`).join("");
          return `<tr>${tds}</tr>`;
        })
        .join("\n");
      out.push(
        `<div class="table-wrap"><table><thead><tr>${thHtml}</tr></thead><tbody>${trHtml}</tbody></table></div>`
      );
      continue;
    }

    // Lists (supports nested indented items cleanly)
    const isListLine = (l) => /^(\s*)([-*+]|\d+\.)\s+(.+)$/.exec(l);
    if (isListLine(line)) {
      const firstM = isListLine(line);
      const isOrdered = /^\d+\./.test(firstM[2]);
      const tag = isOrdered ? "ol" : "ul";
      const items = [];
      while (i < lines.length) {
        const m = isListLine(lines[i]);
        if (!m) break;
        const indent = m[1].length;
        const itemText = m[3];
        if (indent >= 2 && items.length > 0) {
          items[items.length - 1].sub.push(itemText);
        } else {
          items.push({ text: itemText, sub: [] });
        }
        i += 1;
      }
      const itemsHtml = items
        .map((it) => {
          const subHtml =
            it.sub.length > 0
              ? `<ul>${it.sub.map((s) => `<li>${renderInline(s)}</li>`).join("")}</ul>`
              : "";
          return `<li>${renderInline(it.text)}${subHtml}</li>`;
        })
        .join("\n");
      out.push(`<${tag}>${itemsHtml}</${tag}>`);
      continue;
    }

    // Standalone image/embed line (don't wrap <figure> inside <p>)
    if (/^!\[\[[^\]]+\]\]$/.test(trimmed)) {
      out.push(renderInline(trimmed));
      i += 1;
      continue;
    }

    // Paragraph
    const para = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        !curTrim ||
        /^(`{3,})/.test(curTrim) ||
        curTrim.startsWith(">") ||
        /^#{1,6}\s+/.test(curTrim) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(curTrim) ||
        /^!\[\[[^\]]+\]\]$/.test(curTrim) ||
        Boolean(isListLine(cur)) ||
        (curTrim.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1]))
      ) {
        break;
      }
      para.push(curTrim);
      i += 1;
    }
    out.push(`<p>${renderInline(para.join(" "))}</p>`);
  }

  return { html: out.join("\n"), hasMermaid };
}

function buildSidebarHtml(sections, currentNote, currentPagePosix) {
  const groups = new Map();
  for (const sec of sections) {
    const groupName = classifySectionGroup(sec.name);
    if (!groups.has(groupName)) groups.set(groupName, []);
    groups.get(groupName).push(sec);
  }

  const parts = [];
  for (const [groupName, secList] of groups.entries()) {
    parts.push(`<div class="nav-group-label">${escapeHtml(groupName)}</div>`);
    for (const sec of secList) {
      const isCurrentSec = currentNote && currentNote.section === sec.name;
      const openAttr = isCurrentSec || sec.name.startsWith("00 -") ? " open" : "";
      const itemsHtml = sec.notes
        .map((n) => {
          const href = relativeHref(currentPagePosix, n.pagePosix);
          const activeCls = currentNote && currentNote.pagePosix === n.pagePosix ? ' class="is-active"' : "";
          return `<li><a href="${href}"${activeCls}>${escapeHtml(n.title)}</a></li>`;
        })
        .join("");
      parts.push(
        `<details class="nav-section"${openAttr}>` +
          `<summary>${escapeHtml(sec.name)}</summary>` +
          `<ul>${itemsHtml}</ul>` +
          `</details>`
      );
    }
  }
  return parts.join("\n");
}

function renderPageShell({
  title,
  section,
  status,
  contentHtml,
  sidebarHtml,
  currentPagePosix,
  hasMermaid,
  isHome,
  repoUrl,
  tocHref
}) {
  const cssHref = relativeHref(currentPagePosix, "assets/site.css");
  const jsHref = relativeHref(currentPagePosix, "assets/site.js");
  const searchHref = relativeHref(currentPagePosix, "assets/search-index.json");
  const homeHref = relativeHref(currentPagePosix, "index.html");
  const simHref = relativeHref(currentPagePosix, "sim/index.html");
  const rootPrefix = path.posix.relative(path.posix.dirname(currentPagePosix), ".") || ".";

  const statusBadge = status
    ? `<span class="status-badge status-${escapeHtml(status)}">${escapeHtml(status)}</span>`
    : "";

  const heroBanner = isHome
    ? `<div class="hero-card">
        <div class="hero-eyebrow">Interactive Companion &amp; Web Edition</div>
        <h2>Fly the Apollo 11 Lunar Module Landing</h2>
        <p>Step behind the Commander's triangular window with the 0°–46° LPD reticle, working DSKY (<code>P63</code>–<code>P68</code>, <code>1201</code>/<code>1202</code> alarms), FDAI, X-pointer, voice callouts, and 4-stage NASA training — running 100% in your browser.</p>
        <div class="hero-actions">
          <a class="btn-primary" href="${simHref}">Launch 3D Lunar Lander Simulator &rarr;</a>
          <a class="btn-secondary" href="${tocHref}">Browse Table of Contents</a>
          <a class="btn-secondary" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">View GitHub Repository</a>
        </div>
      </div>`
    : "";

  const mermaidScript = hasMermaid
    ? `<script type="module">
        import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
        const theme = document.documentElement.dataset.theme === "light" ? "default" : "dark";
        mermaid.initialize({ startOnLoad: true, theme, securityLevel: "loose" });
      </script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — The Architecture of Apollo</title>
  <link rel="stylesheet" href="${cssHref}" />
  <script>
    (function() {
      try {
        var saved = localStorage.getItem("apollo-theme");
        if (saved === "light" || saved === "dark") {
          document.documentElement.dataset.theme = saved;
        }
      } catch (e) {}
    })();
  </script>
</head>
<body data-search-index="${searchHref}" data-root-prefix="${escapeHtml(rootPrefix)}">
  <header class="top-bar">
    <div class="top-bar-left">
      <button type="button" id="sidebar-toggle" class="icon-btn" aria-label="Toggle navigation">&#9776;</button>
      <a class="brand-link" href="${homeHref}">The Architecture of Apollo</a>
    </div>
    <div class="top-bar-right">
      <a class="sim-cta-btn" href="${simHref}">3D Lunar Lander Sim &rarr;</a>
      <a class="top-link" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>
      <button type="button" id="theme-toggle" class="icon-btn" aria-label="Toggle color theme">Theme</button>
    </div>
  </header>

  <div class="layout">
    <aside id="sidebar" class="sidebar" aria-label="Book Navigation">
      <div class="search-box">
        <input type="search" id="search-input" placeholder="Search 397 notes…" autocomplete="off" aria-label="Search notes" />
        <ul id="search-results" class="search-results" hidden></ul>
      </div>
      <nav class="nav-tree">
        ${sidebarHtml}
      </nav>
    </aside>

    <main class="content">
      <div class="article-meta">
        <span class="meta-section">${escapeHtml(section || "The Architecture of Apollo")}</span>
        ${statusBadge}
      </div>
      ${heroBanner}
      <article class="prose">
        ${contentHtml}
      </article>
      <footer class="page-footer">
        <p><em>The Architecture of Apollo</em> — Personal AI-assisted learning project &amp; primary-source archive. Original text, diagrams, modern code &amp; simulator are <a href="${escapeHtml(repoUrl)}/blob/main/LICENSE.md" target="_blank" rel="noopener noreferrer">MIT-licensed</a>; historical Apollo software &amp; NASA assets carry their respective public-domain / CC BY 2.0 notices.</p>
      </footer>
    </main>
  </div>

  <script src="${jsHref}" defer></script>
  ${mermaidScript}
</body>
</html>
`;
}

const SITE_CSS = `:root {
  --bg: #0c1017;
  --bg-elev: #131924;
  --bg-code: #0a0e14;
  --border: #253042;
  --text: #e6edf7;
  --text-muted: #98a6bd;
  --accent: #58a6ff;
  --accent-strong: #f5a623;
  --callout-note: #2e6fd9;
  --callout-warn: #d9822b;
  --callout-imp: #8b5cf6;
  --callout-tip: #2ea043;
}

:root[data-theme="light"] {
  --bg: #f8fafc;
  --bg-elev: #ffffff;
  --bg-code: #f1f5f9;
  --border: #d8e0eb;
  --text: #111827;
  --text-muted: #4b5563;
  --accent: #0969da;
  --accent-strong: #c26d00;
}

* { box-sizing: border-box; }

html, body {
  margin: 0;
  padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.65;
}

a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }

.top-bar {
  position: sticky;
  top: 0;
  z-index: 30;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  background: var(--bg-elev);
  border-bottom: 1px solid var(--border);
}

.top-bar-left, .top-bar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-link {
  font-weight: 700;
  color: var(--text);
  font-size: 1rem;
  letter-spacing: 0.01em;
}

.sim-cta-btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 6px;
  background: var(--accent-strong);
  color: #111;
  font-weight: 700;
  font-size: 0.85rem;
}
.sim-cta-btn:hover { text-decoration: none; filter: brightness(1.08); }

.top-link {
  color: var(--text-muted);
  font-size: 0.88rem;
}

.icon-btn {
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 5px 10px;
  cursor: pointer;
  font-size: 0.85rem;
}
.icon-btn:hover { border-color: var(--accent); }
#sidebar-toggle { display: none; }

.layout {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  min-height: calc(100vh - 56px);
}

.sidebar {
  position: sticky;
  top: 56px;
  height: calc(100vh - 56px);
  overflow-y: auto;
  background: var(--bg-elev);
  border-right: 1px solid var(--border);
  padding: 14px 12px 32px;
}

.search-box {
  position: relative;
  margin-bottom: 14px;
}

#search-input {
  width: 100%;
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 0.88rem;
}

.search-results {
  list-style: none;
  margin: 6px 0 0;
  padding: 4px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  max-height: 320px;
  overflow-y: auto;
}
.search-results li a {
  display: block;
  padding: 6px 8px;
  border-radius: 4px;
  font-size: 0.84rem;
}
.search-results li a:hover { background: var(--bg-elev); text-decoration: none; }
.search-results .sr-sec { display: block; font-size: 0.72rem; color: var(--text-muted); }

.nav-group-label {
  margin: 14px 6px 6px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.nav-section summary {
  cursor: pointer;
  padding: 5px 6px;
  border-radius: 5px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text);
}
.nav-section summary:hover { background: var(--bg); }
.nav-section ul {
  list-style: none;
  margin: 2px 0 8px 10px;
  padding: 0 0 0 8px;
  border-left: 1px solid var(--border);
}
.nav-section li a {
  display: block;
  padding: 3px 6px;
  border-radius: 4px;
  font-size: 0.82rem;
  color: var(--text-muted);
}
.nav-section li a:hover { color: var(--text); background: var(--bg); text-decoration: none; }
.nav-section li a.is-active {
  color: var(--accent);
  font-weight: 600;
  background: rgba(88, 166, 255, 0.12);
}

.content {
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  padding: 28px 32px 64px;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  font-size: 0.82rem;
  color: var(--text-muted);
}

.status-badge {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  border: 1px solid var(--border);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.status-verified { border-color: #2ea043; color: #3fb950; }
.status-evidence-supported { border-color: #58a6ff; color: #58a6ff; }
.status-explanatory-model { border-color: #d29922; color: #e3b341; }
.status-unverified-account { border-color: #db6d28; color: #f0883e; }
.status-open-question { border-color: #a371f7; color: #bc8cff; }

.hero-card {
  background: linear-gradient(135deg, rgba(245, 166, 35, 0.12), rgba(88, 166, 255, 0.12));
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px 22px;
  margin-bottom: 24px;
}
.hero-eyebrow {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent-strong);
  margin-bottom: 4px;
}
.hero-card h2 { margin: 0 0 8px; font-size: 1.35rem; }
.hero-card p { margin: 0 0 14px; color: var(--text-muted); font-size: 0.94rem; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 10px; }

.btn-primary, .btn-secondary {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: 7px;
  font-size: 0.88rem;
  font-weight: 600;
}
.btn-primary { background: var(--accent-strong); color: #111; }
.btn-primary:hover { text-decoration: none; filter: brightness(1.08); }
.btn-secondary { background: var(--bg-elev); color: var(--text); border: 1px solid var(--border); }
.btn-secondary:hover { text-decoration: none; border-color: var(--accent); }

.prose h1 { font-size: 2rem; line-height: 1.25; margin: 0 0 16px; border-bottom: 1px solid var(--border); padding-bottom: 10px; }
.prose h2 { font-size: 1.45rem; margin: 28px 0 12px; border-bottom: 1px solid var(--border); padding-bottom: 6px; }
.prose h3 { font-size: 1.15rem; margin: 22px 0 8px; }
.prose p { margin: 0 0 14px; }
.prose ul, .prose ol { margin: 0 0 14px; padding-left: 24px; }
.prose li { margin-bottom: 5px; }
.prose hr { border: none; border-top: 1px solid var(--border); margin: 24px 0; }

.prose code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.88em;
  background: var(--bg-code);
  padding: 2px 5px;
  border-radius: 4px;
  border: 1px solid var(--border);
}

.code-block {
  background: var(--bg-code);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px 16px;
  overflow-x: auto;
  margin: 14px 0 18px;
}
.code-block code {
  background: transparent;
  border: none;
  padding: 0;
  font-size: 0.84rem;
  line-height: 1.5;
}

.mermaid {
  background: var(--bg-elev);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px;
  margin: 16px 0 20px;
  overflow-x: auto;
  text-align: center;
}

.media-embed {
  margin: 18px 0 10px;
  text-align: center;
}
.media-embed img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: #fff;
}

.table-wrap { overflow-x: auto; margin: 14px 0 18px; }
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}
th, td {
  border: 1px solid var(--border);
  padding: 8px 10px;
  text-align: left;
  vertical-align: top;
}
th { background: var(--bg-elev); font-weight: 600; }

.callout {
  margin: 16px 0;
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid var(--border);
  border-left: 4px solid var(--callout-note);
  background: var(--bg-elev);
}
.callout-warning, .callout-caution { border-left-color: var(--callout-warn); }
.callout-important { border-left-color: var(--callout-imp); }
.callout-tip { border-left-color: var(--callout-tip); }
.callout-title {
  font-weight: 700;
  font-size: 0.84rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-bottom: 6px;
}
.callout-body p:last-child { margin-bottom: 0; }

blockquote {
  margin: 16px 0;
  padding: 8px 16px;
  border-left: 3px solid var(--border);
  color: var(--text-muted);
}

.page-footer {
  margin-top: 48px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  font-size: 0.8rem;
  color: var(--text-muted);
}

@media (max-width: 900px) {
  #sidebar-toggle { display: inline-flex; }
  .layout { grid-template-columns: 1fr; }
  .sidebar {
    position: fixed;
    left: 0;
    top: 56px;
    width: 290px;
    z-index: 25;
    transform: translateX(-100%);
    transition: transform 0.2s ease;
    box-shadow: 0 8px 28px rgba(0,0,0,0.4);
  }
  .sidebar.is-open { transform: translateX(0); }
  .content { padding: 20px 18px 48px; }
}
`;

const SITE_JS = `(function() {
  const sidebar = document.getElementById("sidebar");
  const toggleBtn = document.getElementById("sidebar-toggle");
  const themeBtn = document.getElementById("theme-toggle");
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", () => sidebar.classList.toggle("is-open"));
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("apollo-theme", next); } catch (e) {}
    });
  }

  let indexPromise = null;
  function loadIndex() {
    if (!indexPromise) {
      const url = document.body.dataset.searchIndex;
      indexPromise = fetch(url).then((r) => r.json()).catch(() => []);
    }
    return indexPromise;
  }

  function joinRel(prefix, target) {
    if (!prefix || prefix === ".") return target;
    return prefix.replace(/\\/$/, "") + "/" + target;
  }

  if (searchInput && searchResults) {
    searchInput.addEventListener("input", async () => {
      const q = searchInput.value.trim().toLowerCase();
      if (q.length < 2) {
        searchResults.hidden = true;
        searchResults.innerHTML = "";
        return;
      }
      const items = await loadIndex();
      const matches = items
        .filter((item) => item.q.includes(q))
        .slice(0, 18);
      if (matches.length === 0) {
        searchResults.innerHTML = "<li style='padding:6px 8px;font-size:0.82rem;color:var(--text-muted)'>No matching notes</li>";
      } else {
        const prefix = document.body.dataset.rootPrefix || ".";
        searchResults.innerHTML = matches
          .map((m) => {
            const href = joinRel(prefix, m.href);
            return "<li><a href=\\"" + href + "\\">" + m.t + "<span class=\\"sr-sec\\">" + m.s + "</span></a></li>";
          })
          .join("");
      }
      searchResults.hidden = false;
    });
  }
})();
`;

function main() {
  const { outDir, repoUrl } = parseArgs(process.argv.slice(2));

  if (!existsSync(BOOK_ROOT)) {
    throw new Error(`Book directory not found: ${BOOK_ROOT}`);
  }

  // Clean and prepare _site/
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, ".nojekyll"), "", "utf-8");

  // Copy raw book/ (excluding .obsidian) so sim/ can fetch raw Markdown and HTML can use 90 - Images / 91 - Diagrams
  cpSync(BOOK_ROOT, path.join(outDir, "book"), {
    recursive: true,
    filter: (src) => {
      const rel = path.relative(BOOK_ROOT, src);
      if (!rel) return true;
      const top = rel.split(path.sep)[0];
      if (top === ".obsidian") return false;
      if (path.basename(src) === ".DS_Store") return false;
      return true;
    }
  });

  // Copy playable static sim/ runtime
  const simOut = path.join(outDir, "sim");
  mkdirSync(simOut, { recursive: true });
  for (const item of ["index.html", "styles", "dist", "vendor"]) {
    const srcPath = path.join(SIM_ROOT, item);
    if (!existsSync(srcPath)) {
      throw new Error(`Missing required simulator asset for Pages build: ${srcPath}`);
    }
    cpSync(srcPath, path.join(simOut, item), { recursive: true });
  }

  // Index all assets in book/90 - Images and book/91 - Diagrams
  const assetLookup = new Map();
  for (const assetDir of ["90 - Images", "91 - Diagrams"]) {
    const fullDir = path.join(BOOK_ROOT, assetDir);
    if (!existsSync(fullDir)) continue;
    for (const fullFile of walkFiles(fullDir)) {
      const rel = toPosix(path.relative(BOOK_ROOT, fullFile));
      const base = path.posix.basename(rel);
      assetLookup.set(rel, rel);
      assetLookup.set(base, rel);
      assetLookup.set(base.toLowerCase(), rel);
    }
  }

  // Discover and parse all Markdown notes in book/
  const mdFiles = walkFiles(BOOK_ROOT).filter((f) => f.toLowerCase().endsWith(".md"));
  const notes = [];
  const noteLookup = new Map();

  for (const fullPath of mdFiles) {
    const bookRelPosix = toPosix(path.relative(BOOK_ROOT, fullPath));
    const stem = path.posix.basename(bookRelPosix, ".md");
    const section = bookRelPosix.split("/")[0];
    const raw = readFileSync(fullPath, "utf-8");
    const { meta, body } = parseFrontmatter(raw);
    const title = (typeof meta.title === "string" && meta.title) ? meta.title : stem;
    const aliases = Array.isArray(meta.aliases) ? meta.aliases : [];
    const tags = Array.isArray(meta.tags) ? meta.tags : [];
    const status = typeof meta.status === "string" ? meta.status : "";
    const pagePosix = `pages/${bookRelPosix.slice(0, -3)}.html`;

    const note = {
      fullPath,
      bookRelPosix,
      pagePosix,
      stem,
      title,
      aliases,
      tags,
      section,
      status,
      body
    };
    notes.push(note);

    noteLookup.set(stem, note);
    noteLookup.set(stem.toLowerCase(), note);
    if (title) {
      if (!noteLookup.has(title)) noteLookup.set(title, note);
      if (!noteLookup.has(title.toLowerCase())) noteLookup.set(title.toLowerCase(), note);
    }
    for (const al of aliases) {
      if (!noteLookup.has(al)) noteLookup.set(al, note);
      if (!noteLookup.has(al.toLowerCase())) noteLookup.set(al.toLowerCase(), note);
    }
  }

  // Group notes into sorted sections for sidebar
  const sectionMap = new Map();
  for (const note of notes) {
    if (!sectionMap.has(note.section)) sectionMap.set(note.section, []);
    sectionMap.get(note.section).push(note);
  }
  const sections = [...sectionMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, secNotes]) => ({
      name,
      notes: secNotes.sort((a, b) => {
        // Put chapter index / MOC / overview first inside each section
        const rank = (n) => {
          if (/^(Chapter \d+|The Architecture of Apollo|Table of Contents)/i.test(n.stem)) return 0;
          if (/Map of Content|Index|Overview/i.test(n.stem)) return 1;
          return 2;
        };
        const ra = rank(a);
        const rb = rank(b);
        return ra !== rb ? ra - rb : a.title.localeCompare(b.title);
      })
    }));

  // Write static assets + search index
  const assetsDir = path.join(outDir, "assets");
  mkdirSync(assetsDir, { recursive: true });
  writeFileSync(path.join(assetsDir, "site.css"), SITE_CSS, "utf-8");
  writeFileSync(path.join(assetsDir, "site.js"), SITE_JS, "utf-8");

  const searchIndex = notes.map((n) => ({
    t: escapeHtml(n.title),
    s: escapeHtml(n.section),
    href: encodePosixPath(n.pagePosix),
    q: [n.title, n.stem, n.section, ...n.aliases, ...n.tags].join(" ").toLowerCase()
  }));
  writeFileSync(path.join(assetsDir, "search-index.json"), JSON.stringify(searchIndex), "utf-8");

  // Render every note to pages/<...>.html
  let mermaidPageCount = 0;
  for (const note of notes) {
    const { html: contentHtml, hasMermaid } = renderMarkdown(note.body, {
      currentPagePosix: note.pagePosix,
      currentBookRelPosix: note.bookRelPosix,
      noteLookup,
      assetLookup,
      repoUrl
    });
    if (hasMermaid) mermaidPageCount += 1;

    const sidebarHtml = buildSidebarHtml(sections, note, note.pagePosix);
    const fullHtml = renderPageShell({
      title: note.title,
      section: note.section,
      status: note.status,
      contentHtml,
      sidebarHtml,
      currentPagePosix: note.pagePosix,
      hasMermaid,
      isHome: false,
      repoUrl,
      tocHref: relativeHref(note.pagePosix, noteLookup.get("Table of Contents")?.pagePosix ?? "index.html")
    });

    const outFile = path.join(outDir, note.pagePosix);
    mkdirSync(path.dirname(outFile), { recursive: true });
    writeFileSync(outFile, fullHtml, "utf-8");
  }

  // Render root index.html from "The Architecture of Apollo"
  const landingNote = noteLookup.get("The Architecture of Apollo") ?? notes[0];
  const { html: homeHtml, hasMermaid: homeMermaid } = renderMarkdown(landingNote.body, {
    currentPagePosix: "index.html",
    currentBookRelPosix: landingNote.bookRelPosix,
    noteLookup,
    assetLookup,
    repoUrl
  });
  const homeSidebar = buildSidebarHtml(sections, landingNote, "index.html");
  const tocNote = noteLookup.get("Table of Contents");
  const rootIndexHtml = renderPageShell({
    title: landingNote.title,
    section: "Web Edition & Interactive Simulator",
    status: landingNote.status,
    contentHtml: homeHtml,
    sidebarHtml: homeSidebar,
    currentPagePosix: "index.html",
    hasMermaid: homeMermaid,
    isHome: true,
    repoUrl,
    tocHref: tocNote ? relativeHref("index.html", tocNote.pagePosix) : "index.html"
  });
  writeFileSync(path.join(outDir, "index.html"), rootIndexHtml, "utf-8");

  console.log(
    `Built static site in ${path.relative(REPO_ROOT, outDir) || "."}: ` +
      `${notes.length} HTML notes (${mermaidPageCount} with Mermaid), ` +
      `${assetLookup.size > 0 ? "assets + raw book/" : ""} + sim/ + .nojekyll`
  );
}

main();
