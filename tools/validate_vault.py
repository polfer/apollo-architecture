#!/usr/bin/env python3
"""Comprehensive stdlib-only validator for The Architecture of Apollo Obsidian vault.

Implements all 16 automated integrity, link, frontmatter, and provenance checks
using Python 3.9+ standard library modules only (zero third-party dependencies).
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass, field
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from typing import Any, Dict, List, Optional, Sequence, Set, Tuple
import urllib.error
import urllib.parse
import urllib.request


REQUIRED_ROOT_FILES: Tuple[str, ...] = (
    "README.md",
    "CHANGELOG.md",
    "LICENSE.md",
    "AGENTS.md",
)

REQUIRED_ROOT_DIRS: Tuple[str, ...] = (
    "book",
    "reference",
    "tools",
)

VALID_TYPES: Set[str] = {
    "landing",
    "index",
    "chapter-index",
    "technical-note",
    "person",
    "mission",
    "spacecraft",
    "hardware",
    "register",
    "instruction",
    "software-component",
    "algorithm",
    "math-concept",
    "historical-event",
    "glossary",
    "technical-reference",
    "annotated-source",
    "source-index",
    "code-example",
    "lab",
    "historical-document",
    "reference",
    "bibliography",
    "research-note",
    "license",
    "admin",
    "moc",
}

VALID_SYSTEMS: Set[str] = {
    "AGC",
    "AGS",
    "DSKY",
    "DEDA",
    "IMU",
    "PGNCS",
    "Apollo-CM",
    "Apollo-LM",
    "Ground",
}

VALID_STATUSES: Set[str] = {
    "verified",
    "evidence-supported",
    "explanatory-model",
    "unverified-account",
    "open-question",
}

SUBSTANTIVE_TYPES: Set[str] = {
    "chapter-index",
    "technical-note",
    "person",
    "mission",
    "spacecraft",
    "hardware",
    "register",
    "instruction",
    "software-component",
    "algorithm",
    "math-concept",
    "historical-event",
    "glossary",
    "technical-reference",
}

REQUIRED_REF_FIELDS: List[Tuple[str, Tuple[str, ...]]] = [
    ("Title", ("title",)),
    ("Author / Organization", ("author / organization", "author/organization", "author", "organization")),
    ("Publication Date", ("publication date", "date")),
    ("Document Identifier", ("document identifier", "doc id", "identifier")),
    ("Original URL", ("original url",)),
    ("Archival URL", ("archival url",)),
    ("Retrieval Date", ("retrieval date",)),
    ("Relevant Pages", ("relevant pages", "pages")),
    ("Local Location", ("local location", "local document location")),
    ("Copyright / License Status", ("copyright / license status", "copyright/license status", "license status", "copyright")),
    ("Reliability / Provenance Notes", ("reliability / provenance notes", "reliability/provenance notes", "provenance notes", "reliability")),
]

MERMAID_HEADERS: Set[str] = {
    "flowchart",
    "graph",
    "sequenceDiagram",
    "stateDiagram",
    "stateDiagram-v2",
    "classDiagram",
    "erDiagram",
    "timeline",
    "quadrantChart",
    "mindmap",
}

IMAGE_EXTENSIONS: Set[str] = {
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".svg",
    ".gif",
    ".bmp",
    ".tif",
    ".tiff",
}

KEBAB_TAG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
HEADING_RE = re.compile(r"^(#{1,6})\s+(.+?)\s*#*\s*$")
BLOCK_ID_RE = re.compile(r"(?:^|\s)\^([A-Za-z0-9-]+)\s*$")
FENCE_OPEN_RE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
PLACEHOLDER_PATTERNS: List[Tuple[str, re.Pattern[str]]] = [
    ("TODO", re.compile(r"\bTODO\b")),
    ("TBD", re.compile(r"\bTBD\b")),
    ("FIXME", re.compile(r"\bFIXME\b")),
    ("placeholder", re.compile(r"\bplaceholder\b", re.IGNORECASE)),
    ("coming soon", re.compile(r"\bcoming soon\b", re.IGNORECASE)),
    ("lorem ipsum", re.compile(r"\blorem ipsum\b", re.IGNORECASE)),
    ("[insert ...]", re.compile(r"\[insert\b[^\]]*\]", re.IGNORECASE)),
]
SELF_TALK_PATTERNS: List[Tuple[str, re.Pattern[str]]] = [
    ("drafting self-talk 'Wait[:—]'", re.compile(r"\bWait[:—]")),
    ("drafting self-talk 'Let's (check|verify|quickly)'", re.compile(r"\bLet's (?:check|verify|quickly)\b", re.IGNORECASE)),
]
CANONICAL_REGISTRY_RE = re.compile(r"\bCanonical Registry\b")
BARE_URL_RE = re.compile(r"https?://[^\s<>\"'`\]]+")


def trim_trailing_url_punct(url: str) -> str:
    """Strip trailing sentence punctuation and only unbalanced closing parens."""
    u = url
    while u:
        if u[-1] in ".,;:":
            u = u[:-1]
        elif u[-1] == ")" and u.count(")") > u.count("("):
            u = u[:-1]
        else:
            break
    return u


@dataclass
class Issue:
    check_id: int
    check_name: str
    severity: str  # "error" | "warning"
    path: str
    line: Optional[int]
    message: str

    def to_dict(self) -> Dict[str, Any]:
        return {
            "check_id": self.check_id,
            "check_name": self.check_name,
            "severity": self.severity,
            "path": self.path,
            "line": self.line,
            "message": self.message,
        }


@dataclass
class CheckResult:
    check_id: int
    name: str
    status: str = "PASS"  # "PASS" | "FAIL" | "WARN"
    errors: int = 0
    warnings: int = 0
    details: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "check_id": self.check_id,
            "name": self.name,
            "status": self.status,
            "errors": self.errors,
            "warnings": self.warnings,
            "details": self.details,
        }


@dataclass
class ParsedNote:
    path: Path
    rel_book: str
    rel_root: str
    section: str
    frontmatter: Optional[Dict[str, Any]]
    frontmatter_error: Optional[str]
    body: str
    body_start_line: int
    raw_lines: List[str]
    headings_exact: Set[str]
    headings_norm: Set[str]
    headings_slug: Set[str]
    block_ids: Set[str]
    wikilinks: List[Tuple[int, str, str]]  # (line_no, raw, target_part)
    embeds: List[Tuple[int, str, str]]  # (line_no, raw, target_part)
    md_links: List[Tuple[int, str, str, bool]]  # (line_no, label, target, has_unencoded_space)
    mermaid_blocks: List[Tuple[int, str]]  # (start_line, content)
    masked_non_fence_lines: List[Tuple[int, str]]
    prose_words: int


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        while True:
            chunk = f.read(65536)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()


def strip_inline_markdown(text: str) -> str:
    """Reduce heading text to plain display text like Obsidian does."""
    # [[Target|Alias]] -> Alias, [[Target]] -> Target
    text = re.sub(r"\[\[[^\]|]+\|([^\]]+)\]\]", r"\1", text)
    text = re.sub(r"\[\[([^\]]+)\]\]", r"\1", text)
    # [label](url) -> label
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    # Remove inline code ticks and emphasis markers
    text = text.replace("`", "")
    text = re.sub(r"[*_~]+", "", text)
    return " ".join(text.split())


def slugify_heading(text: str) -> str:
    """Create GitHub/Obsidian-style lowercase hyphenated slug."""
    plain = strip_inline_markdown(text).lower()
    out_chars: List[str] = []
    for ch in plain:
        if ch.isalnum():
            out_chars.append(ch)
        elif ch in (" ", "-", "_"):
            out_chars.append("-")
    slug = "".join(out_chars)
    slug = re.sub(r"-{2,}", "-", slug).strip("-")
    return slug


def parse_scalar(raw: str, line_no: int) -> Any:
    """Parse a single-line YAML scalar under the strict SPEC Section 3.3 subset."""
    val = raw.strip()
    if val == "" or val in ("null", "~"):
        return None
    if val == "true":
        return True
    if val == "false":
        return False

    # Reject block scalars, anchors, aliases, tags
    if val[0] in ("|", ">", "&", "*", "!", "@", "`"):
        raise ValueError(f"Line {line_no}: unsupported YAML scalar prefix {val[0]!r}")

    if val.startswith('"'):
        if len(val) < 2 or not val.endswith('"'):
            raise ValueError(f"Line {line_no}: unterminated double-quoted string")
        inner = val[1:-1]
        out: List[str] = []
        i = 0
        while i < len(inner):
            ch = inner[i]
            if ch == "\\":
                if i + 1 >= len(inner):
                    raise ValueError(f"Line {line_no}: trailing backslash in string")
                nxt = inner[i + 1]
                esc_map = {'"': '"', "\\": "\\", "n": "\n", "t": "\t", "r": "\r", "/": "/"}
                if nxt in esc_map:
                    out.append(esc_map[nxt])
                else:
                    out.append(nxt)
                i += 2
            elif ch == '"':
                raise ValueError(f"Line {line_no}: unescaped quote inside double-quoted string")
            else:
                out.append(ch)
                i += 1
        return "".join(out)

    if val.startswith("'"):
        if len(val) < 2 or not val.endswith("'"):
            raise ValueError(f"Line {line_no}: unterminated single-quoted string")
        inner = val[1:-1]
        # Single quotes only escape '' -> '
        cleaned = inner.replace("''", "'")
        return cleaned

    if val.startswith("{"):
        raise ValueError(f"Line {line_no}: inline YAML mappings are not allowed")

    if val.startswith("["):
        raise ValueError(f"Line {line_no}: unexpected '[' in scalar context")

    # Unquoted scalar safety per SPEC 3.3
    for forbidden in (":", "#", "[", "]"):
        if forbidden in val:
            raise ValueError(
                f"Line {line_no}: unquoted YAML scalar contains {forbidden!r}; must be double-quoted"
            )

    if re.fullmatch(r"-?\d+", val):
        return int(val)
    return val


def parse_inline_list(raw: str, line_no: int) -> List[Any]:
    val = raw.strip()
    if not (val.startswith("[") and val.endswith("]")):
        raise ValueError(f"Line {line_no}: invalid inline list")
    inner = val[1:-1].strip()
    if not inner:
        return []
    items: List[str] = []
    buf: List[str] = []
    in_dq = False
    in_sq = False
    i = 0
    while i < len(inner):
        ch = inner[i]
        if in_dq:
            buf.append(ch)
            if ch == "\\" and i + 1 < len(inner):
                buf.append(inner[i + 1])
                i += 2
                continue
            if ch == '"':
                in_dq = False
        elif in_sq:
            buf.append(ch)
            if ch == "'" and i + 1 < len(inner) and inner[i + 1] == "'":
                buf.append("'")
                i += 2
                continue
            if ch == "'":
                in_sq = False
        else:
            if ch == '"':
                in_dq = True
                buf.append(ch)
            elif ch == "'":
                in_sq = True
                buf.append(ch)
            elif ch == ",":
                items.append("".join(buf).strip())
                buf = []
            else:
                buf.append(ch)
        i += 1
    if in_dq or in_sq:
        raise ValueError(f"Line {line_no}: unterminated quote in inline list")
    if buf or (items and inner.endswith(",")):
        tail = "".join(buf).strip()
        if tail:
            items.append(tail)
    return [parse_scalar(item, line_no) for item in items]


def parse_frontmatter(raw_text: str) -> Tuple[Optional[Dict[str, Any]], str, int, Optional[str]]:
    """Parse strict YAML frontmatter per SPEC 3.3.

    Returns (data, body_text, body_start_line_1based, error_message).
    """
    if "\r\n" in raw_text or "\r" in raw_text:
        return None, raw_text, 1, "File uses CR/CRLF line endings; LF required"

    lines = raw_text.split("\n")
    if not lines or lines[0] != "---":
        return None, raw_text, 1, "Missing opening '---' YAML frontmatter delimiter on line 1"

    end_idx: Optional[int] = None
    for idx in range(1, len(lines)):
        if lines[idx] == "---":
            end_idx = idx
            break
    if end_idx is None:
        return None, raw_text, 1, "Unclosed YAML frontmatter (missing closing '---')"

    fm_lines = lines[1:end_idx]
    body_text = "\n".join(lines[end_idx + 1 :])
    body_start_line = end_idx + 2

    data: Dict[str, Any] = {}
    current_list_key: Optional[str] = None

    for offset, line in enumerate(fm_lines):
        line_no = offset + 2
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if "\t" in line[: len(line) - len(line.lstrip())]:
            return None, body_text, body_start_line, f"Line {line_no}: tabs not allowed in YAML indentation"

        # Block list item: "  - item"
        if line.startswith("  - ") or line == "  -":
            if current_list_key is None:
                return None, body_text, body_start_line, f"Line {line_no}: list item without parent key"
            item_raw = line[4:] if len(line) >= 4 else ""
            try:
                parsed_item = parse_scalar(item_raw, line_no)
            except ValueError as exc:
                return None, body_text, body_start_line, str(exc)
            if parsed_item is None and item_raw.strip() == "":
                return None, body_text, body_start_line, f"Line {line_no}: empty list item"
            data[current_list_key].append(parsed_item)
            continue

        if line.startswith(" "):
            return None, body_text, body_start_line, f"Line {line_no}: invalid YAML indentation (expected top-level key or '  - ' item)"

        current_list_key = None
        if ":" not in line:
            return None, body_text, body_start_line, f"Line {line_no}: expected 'key: value'"

        key_part, val_part = line.split(":", 1)
        key = key_part.strip()
        if not key or not re.fullmatch(r"[A-Za-z0-9_-]+", key):
            return None, body_text, body_start_line, f"Line {line_no}: invalid YAML key {key!r}"
        if key in data:
            return None, body_text, body_start_line, f"Line {line_no}: duplicate YAML key {key!r}"

        val_stripped = val_part.strip()
        if val_stripped == "":
            # Expect block list items below (or null if none follow)
            data[key] = []
            current_list_key = key
        elif val_stripped.startswith("["):
            try:
                data[key] = parse_inline_list(val_stripped, line_no)
            except ValueError as exc:
                return None, body_text, body_start_line, str(exc)
        else:
            try:
                data[key] = parse_scalar(val_stripped, line_no)
            except ValueError as exc:
                return None, body_text, body_start_line, str(exc)

    return data, body_text, body_start_line, None


def mask_inline_code_and_html(line: str, in_html_comment: bool) -> Tuple[str, bool]:
    """Return a version of line with inline code spans and HTML comments replaced by spaces."""
    out: List[str] = list(line)
    i = 0
    n = len(line)
    while i < n:
        if in_html_comment:
            end = line.find("-->", i)
            if end == -1:
                for k in range(i, n):
                    out[k] = " "
                return "".join(out), True
            for k in range(i, end + 3):
                out[k] = " "
            in_html_comment = False
            i = end + 3
            continue

        if line.startswith("<!--", i):
            in_html_comment = True
            end = line.find("-->", i + 4)
            if end == -1:
                for k in range(i, n):
                    out[k] = " "
                return "".join(out), True
            for k in range(i, end + 3):
                out[k] = " "
            in_html_comment = False
            i = end + 3
            continue

        if line[i] == "\\" and i + 1 < n:
            i += 2
            continue

        if line[i] == "`":
            tick_start = i
            while i < n and line[i] == "`":
                i += 1
            tick_len = i - tick_start
            # Find matching backtick run of exact length tick_len
            j = i
            matched_end = -1
            while j < n:
                if line[j] == "`":
                    run_start = j
                    while j < n and line[j] == "`":
                        j += 1
                    if j - run_start == tick_len:
                        matched_end = j
                        break
                else:
                    j += 1
            if matched_end != -1:
                for k in range(tick_start, matched_end):
                    out[k] = " "
                i = matched_end
                continue
            # Unmatched backtick run is literal text
            continue

        i += 1

    return "".join(out), in_html_comment


def extract_markdown_links(masked_line: str) -> List[Tuple[str, str, bool]]:
    """Extract [label](target) links from a code-masked line, ignoring ![[...]] and [[...]].

    Returns list of (label, target, has_unencoded_space).
    """
    links: List[Tuple[str, str, bool]] = []
    i = 0
    n = len(masked_line)
    while i < n:
        if masked_line[i] == "\\" and i + 1 < n:
            i += 2
            continue
        if masked_line[i] == "[":
            # Skip wikilinks [[...]]
            if i + 1 < n and masked_line[i + 1] == "[":
                i += 2
                continue
            # Find matching ']' allowing nested [...] (e.g. [![alt](img)](url))
            depth = 1
            j = i + 1
            while j < n and depth > 0:
                if masked_line[j] == "\\" and j + 1 < n:
                    j += 2
                    continue
                if masked_line[j] == "[":
                    depth += 1
                elif masked_line[j] == "]":
                    depth -= 1
                j += 1
            if depth == 0 and j < n and masked_line[j] == "(":
                label = masked_line[i + 1 : j - 1]
                # Parse (...) supporting balanced parentheses inside target
                k = j + 1
                pdepth = 1
                in_quote: Optional[str] = None
                while k < n and pdepth > 0:
                    ch = masked_line[k]
                    if ch == "\\" and k + 1 < n:
                        k += 2
                        continue
                    if in_quote:
                        if ch == in_quote:
                            in_quote = None
                    else:
                        if ch in ('"', "'"):
                            in_quote = ch
                        elif ch == "(":
                            pdepth += 1
                        elif ch == ")":
                            pdepth -= 1
                    k += 1
                if pdepth == 0:
                    raw_target = masked_line[j + 1 : k - 1].strip()
                    has_unencoded_space = False
                    target = raw_target
                    if target.startswith("<") and ">" in target:
                        target = target[1 : target.index(">")].strip()
                    else:
                        # Strip optional trailing title "..." or '...'
                        dest_only = re.sub(
                            r'\s+(?:"[^"]*"|\'[^\']*\')\s*$', "", raw_target
                        ).strip()
                        if any(ch.isspace() for ch in dest_only):
                            has_unencoded_space = True
                        target = dest_only
                    if target:
                        links.append((label, target, has_unencoded_space))
                    i = k
                    continue
        i += 1
    return links


def check_unbalanced_brackets_and_math(
    masked_lines: List[Tuple[int, str]],
) -> Tuple[List[Tuple[int, str]], Optional[int]]:
    """Return list of (line_no, msg) for unbalanced [[/]], and unclosed $$ line_no if any."""
    bracket_issues: List[Tuple[int, str]] = []
    dollar_positions: List[int] = []

    for line_no, line in masked_lines:
        # Check $$ occurrences (ignoring \$)
        i = 0
        n = len(line)
        while i < n:
            if line[i] == "\\" and i + 1 < n:
                i += 2
                continue
            if line[i : i + 2] == "$$":
                dollar_positions.append(line_no)
                i += 2
                continue
            i += 1

        # Check [[ and ]] balance on each line / across line
        i = 0
        depth = 0
        while i < n:
            if line[i] == "\\" and i + 1 < n:
                i += 2
                continue
            if line[i : i + 2] == "[[":
                if depth > 0:
                    bracket_issues.append((line_no, "Nested unclosed '[[' inside wikilink"))
                depth += 1
                i += 2
                continue
            if line[i : i + 2] == "]]":
                if depth == 0:
                    bracket_issues.append((line_no, "Unmatched ']]' without opening '[['"))
                else:
                    depth -= 1
                i += 2
                continue
            i += 1
        if depth > 0:
            bracket_issues.append((line_no, "Unclosed '[[' without matching ']]'"))

    unclosed_math_line = dollar_positions[-1] if (len(dollar_positions) % 2 == 1) else None
    return bracket_issues, unclosed_math_line


def scan_note(
    path: Path, book_dir: Path, root_dir: Path
) -> Tuple[ParsedNote, List[Issue]]:
    issues: List[Issue] = []
    rel_book = path.relative_to(book_dir).as_posix()
    rel_root = path.relative_to(root_dir).as_posix()
    section = path.relative_to(book_dir).parts[0]

    raw_text = path.read_text(encoding="utf-8", errors="replace")
    fm, body, body_start_line, fm_err = parse_frontmatter(raw_text)
    if fm_err:
        issues.append(
            Issue(
                6,
                "Invalid YAML Frontmatter",
                "error",
                rel_root,
                1,
                fm_err,
            )
        )

    body_lines = body.split("\n")
    in_fence = False
    fence_char = ""
    fence_len = 0
    fence_start_line = 0
    fence_lang = ""
    mermaid_buf: List[str] = []
    in_html_comment = False

    headings_exact: Set[str] = set()
    headings_norm: Set[str] = set()
    headings_slug: Set[str] = set()
    seen_heading_norms: Dict[str, int] = {}
    seen_heading_slugs: Dict[str, int] = {}
    block_ids: Set[str] = set()
    wikilinks: List[Tuple[int, str, str]] = []
    embeds: List[Tuple[int, str, str]] = []
    md_links: List[Tuple[int, str, str, bool]] = []
    mermaid_blocks: List[Tuple[int, str]] = []
    masked_non_fence_lines: List[Tuple[int, str]] = []
    prose_words = 0

    for idx, line in enumerate(body_lines):
        line_no = body_start_line + idx
        if in_fence:
            stripped = line.strip()
            if (
                len(stripped) >= fence_len
                and set(stripped) == {fence_char}
                and line.startswith(("   ", "  ", " ", ""))
                and len(line) - len(line.lstrip(" ")) <= 3
            ):
                if fence_lang == "mermaid":
                    mermaid_blocks.append((fence_start_line, "\n".join(mermaid_buf)))
                in_fence = False
                fence_lang = ""
                mermaid_buf = []
            elif fence_lang == "mermaid":
                mermaid_buf.append(line)
            continue

        m_fence = FENCE_OPEN_RE.match(line)
        if m_fence:
            token = m_fence.group(1)
            rest = m_fence.group(2).strip()
            # Backtick info string cannot contain backticks (CommonMark inline code on line)
            if not (token[0] == "`" and "`" in rest):
                in_fence = True
                fence_char = token[0]
                fence_len = len(token)
                fence_start_line = line_no
                fence_lang = rest.split()[0].lower() if rest else ""
                mermaid_buf = []
                continue

        masked, in_html_comment = mask_inline_code_and_html(line, in_html_comment)
        masked_non_fence_lines.append((line_no, masked))

        # Headings & block IDs
        hm = HEADING_RE.match(line)
        if hm:
            heading_text = hm.group(2).strip()
            norm_h = strip_inline_markdown(heading_text).lower()
            slug = slugify_heading(heading_text)
            if norm_h in seen_heading_norms:
                issues.append(
                    Issue(
                        7,
                        "Malformed Markdown",
                        "error",
                        rel_root,
                        line_no,
                        f"Duplicate heading {heading_text!r} (first seen on line {seen_heading_norms[norm_h]})",
                    )
                )
            else:
                seen_heading_norms[norm_h] = line_no
            if slug:
                if slug in seen_heading_slugs and seen_heading_slugs[slug] != seen_heading_norms.get(norm_h):
                    issues.append(
                        Issue(
                            7,
                            "Malformed Markdown",
                            "error",
                            rel_root,
                            line_no,
                            f"Duplicate heading slug '#{slug}' (first seen on line {seen_heading_slugs[slug]})",
                        )
                    )
                elif slug not in seen_heading_slugs:
                    seen_heading_slugs[slug] = line_no
            headings_exact.add(heading_text.lower())
            headings_norm.add(norm_h)
            if slug:
                headings_slug.add(slug)

        bm = BLOCK_ID_RE.search(line)
        if bm:
            block_ids.add(bm.group(1).lower())

        # Word count (exclude HTML comments; keep inline words, strip link syntax punctuation)
        # Use raw line stripped of HTML comments
        clean_for_words = re.sub(r"<!--.*?-->", " ", line)
        prose_words += len(re.findall(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*", clean_for_words))

        # Extract ![[...]] embeds and [[...]] wikilinks from masked line
        # Scan left-to-right so ![[...]] is not double-counted as [[...]]
        pos = 0
        n = len(masked)
        while pos < n:
            if masked[pos] == "\\" and pos + 1 < n:
                pos += 2
                continue
            if masked[pos : pos + 3] == "![[":
                end = masked.find("]]", pos + 3)
                if end != -1:
                    inner = masked[pos + 3 : end]
                    target_part = inner.split("|", 1)[0].strip()
                    embeds.append((line_no, inner, target_part))
                    pos = end + 2
                    continue
            if masked[pos : pos + 2] == "[[":
                end = masked.find("]]", pos + 2)
                if end != -1:
                    inner = masked[pos + 2 : end]
                    target_part = inner.split("|", 1)[0].strip()
                    wikilinks.append((line_no, inner, target_part))
                    pos = end + 2
                    continue
            pos += 1

        # Extract standard markdown links
        for label, target, has_unencoded_space in extract_markdown_links(masked):
            md_links.append((line_no, label, target, has_unencoded_space))

    if in_fence:
        issues.append(
            Issue(
                7,
                "Malformed Markdown",
                "error",
                rel_root,
                fence_start_line,
                f"Unclosed fenced code block opened with {fence_char * fence_len!r}",
            )
        )

    bracket_issues, unclosed_math_line = check_unbalanced_brackets_and_math(
        masked_non_fence_lines
    )
    for b_line, b_msg in bracket_issues:
        issues.append(Issue(7, "Malformed Markdown", "error", rel_root, b_line, b_msg))
    if unclosed_math_line is not None:
        issues.append(
            Issue(
                7,
                "Malformed Markdown",
                "error",
                rel_root,
                unclosed_math_line,
                "Unclosed display math block '$$' (odd number of '$$' tokens)",
            )
        )

    note = ParsedNote(
        path=path,
        rel_book=rel_book,
        rel_root=rel_root,
        section=section,
        frontmatter=fm,
        frontmatter_error=fm_err,
        body=body,
        body_start_line=body_start_line,
        raw_lines=raw_text.split("\n"),
        headings_exact=headings_exact,
        headings_norm=headings_norm,
        headings_slug=headings_slug,
        block_ids=block_ids,
        wikilinks=wikilinks,
        embeds=embeds,
        md_links=md_links,
        mermaid_blocks=mermaid_blocks,
        masked_non_fence_lines=masked_non_fence_lines,
        prose_words=prose_words,
    )
    return note, issues


def validate_frontmatter_schema(
    note: ParsedNote, all_sections: Set[str]
) -> List[Issue]:
    issues: List[Issue] = []
    fm = note.frontmatter
    if fm is None:
        return issues

    def err(msg: str) -> None:
        issues.append(Issue(6, "Invalid YAML Frontmatter", "error", note.rel_root, 1, msg))

    required_base = ("title", "aliases", "tags", "type", "chapter", "section", "systems", "status")
    for field_name in required_base:
        if field_name not in fm:
            err(f"Missing required frontmatter field {field_name!r}")

    if "title" in fm:
        if not isinstance(fm["title"], str) or not fm["title"].strip():
            err("'title' must be a non-empty string")

    if "aliases" in fm:
        if not isinstance(fm["aliases"], list) or not all(
            isinstance(a, str) and a.strip() for a in fm["aliases"]
        ):
            err("'aliases' must be a list of non-empty strings (or [])")

    if "tags" in fm:
        if not isinstance(fm["tags"], list) or len(fm["tags"]) == 0:
            err("'tags' must be a non-empty list of kebab-case strings")
        else:
            for tag in fm["tags"]:
                if not isinstance(tag, str) or not KEBAB_TAG_RE.match(tag):
                    err(f"Tag {tag!r} must be lowercase kebab-case")

    note_type = fm.get("type")
    if "type" in fm:
        if not isinstance(note_type, str) or note_type not in VALID_TYPES:
            err(f"Invalid 'type' {note_type!r}")

    # Check chapter vs folder prefix
    chap_prefix_m = re.match(r"^(\d{2}) - ", note.section)
    if "chapter" in fm:
        chap_val = fm["chapter"]
        if chap_prefix_m:
            expected_chap = int(chap_prefix_m.group(1))
            if expected_chap <= 20:
                if (
                    not isinstance(chap_val, int)
                    or isinstance(chap_val, bool)
                    or chap_val != expected_chap
                ):
                    err(f"'chapter' must be {expected_chap} for notes in {note.section!r}, got {chap_val!r}")
            else:
                if chap_val is not None:
                    err(f"'chapter' must be null for non-chapter section {note.section!r}, got {chap_val!r}")
        else:
            if chap_val is not None:
                err(f"'chapter' must be null for non-chapter section {note.section!r}, got {chap_val!r}")

    if "section" in fm:
        sec_val = fm["section"]
        if not isinstance(sec_val, str) or sec_val != note.section or sec_val not in all_sections:
            err(f"'section' must match top-level folder {note.section!r}, got {sec_val!r}")

    if "systems" in fm:
        sys_val = fm["systems"]
        if not isinstance(sys_val, list) or not all(
            isinstance(s, str) and s in VALID_SYSTEMS for s in sys_val
        ):
            err(f"'systems' must be a list subset of {sorted(VALID_SYSTEMS)}")

    if "status" in fm:
        st_val = fm["status"]
        if not isinstance(st_val, str) or st_val not in VALID_STATUSES:
            err(f"Invalid 'status' {st_val!r}")

    # Chapter 01-20 chapter-index / technical-note requirements
    if chap_prefix_m and 1 <= int(chap_prefix_m.group(1)) <= 20 and note_type in (
        "chapter-index",
        "technical-note",
    ):
        for req_ch_field in ("order", "prev", "next", "sources"):
            if req_ch_field not in fm:
                err(f"Missing required chapter note field {req_ch_field!r}")
        if "order" in fm:
            ord_val = fm["order"]
            if not isinstance(ord_val, int) or isinstance(ord_val, bool) or ord_val < 1:
                err("'order' must be an integer >= 1")
        for nav_field in ("prev", "next"):
            if nav_field in fm:
                nv = fm[nav_field]
                if nv is not None and (not isinstance(nv, str) or not nv.startswith("[[") or not nv.endswith("]]")):
                    err(f"'{nav_field}' must be a wikilink string '[[...]]' or null, got {nv!r}")
        if "sources" in fm:
            srcs = fm["sources"]
            if not isinstance(srcs, list) or len(srcs) == 0 or not all(
                isinstance(s, str) and s.strip() for s in srcs
            ):
                err("'sources' must be a non-empty list of source IDs")

    return issues


def strip_mermaid_strings(line: str) -> str:
    """Replace quoted strings with empty placeholders for delimiter counting."""
    out: List[str] = []
    in_dq = False
    i = 0
    while i < len(line):
        ch = line[i]
        if in_dq:
            if ch == "\\" and i + 1 < len(line):
                i += 2
                continue
            if ch == '"':
                in_dq = False
                out.append('"')
        else:
            if ch == '"':
                in_dq = True
                out.append('"')
            else:
                out.append(ch)
        i += 1
    return "".join(out)


def lint_mermaid_block(content: str, source_path: str, start_line: int) -> List[Issue]:
    """Lint Mermaid syntax for Obsidian compatibility."""
    issues: List[Issue] = []
    lines = content.split("\n")

    # Skip leading empty lines, %% comments, or --- frontmatter inside mermaid
    idx = 0
    if idx < len(lines) and lines[idx].strip() == "---":
        idx += 1
        while idx < len(lines) and lines[idx].strip() != "---":
            idx += 1
        idx += 1

    header_type: Optional[str] = None
    header_line = start_line
    for i in range(idx, len(lines)):
        s = lines[i].strip()
        if not s or s.startswith("%%"):
            continue
        first_tok = s.split()[0]
        if first_tok in MERMAID_HEADERS:
            header_type = first_tok
            header_line = start_line + i
        else:
            issues.append(
                Issue(
                    8,
                    "Mermaid Syntax Check",
                    "error",
                    source_path,
                    start_line + i,
                    f"Unrecognized or missing Mermaid diagram header: {first_tok!r}",
                )
            )
        idx = i + 1
        break

    if header_type is None and not issues:
        issues.append(
            Issue(
                8,
                "Mermaid Syntax Check",
                "error",
                source_path,
                start_line,
                "Empty Mermaid diagram block",
            )
        )
        return issues

    subgraph_depth = 0
    seq_block_depth = 0
    brace_depth = 0

    for i in range(idx, len(lines)):
        raw_line = lines[i]
        s = raw_line.strip()
        cur_line = start_line + i
        if not s or s.startswith("%%"):
            continue

        # Check balanced double quotes on line
        dq_count = 0
        k = 0
        while k < len(s):
            if s[k] == "\\" and k + 1 < len(s):
                k += 2
                continue
            if s[k] == '"':
                dq_count += 1
            k += 1
        if dq_count % 2 != 0:
            issues.append(
                Issue(
                    8,
                    "Mermaid Syntax Check",
                    "error",
                    source_path,
                    cur_line,
                    "Unbalanced double quotes in Mermaid statement",
                )
            )

        # Strip quoted strings for structural checks
        unquoted = strip_mermaid_strings(s)

        if header_type in ("flowchart", "graph"):
            # Track subgraph / end
            if re.match(r"^subgraph\b", unquoted):
                subgraph_depth += 1
            elif unquoted == "end":
                if subgraph_depth == 0:
                    issues.append(
                        Issue(
                            8,
                            "Mermaid Syntax Check",
                            "error",
                            source_path,
                            cur_line,
                            "Unmatched 'end' without opening 'subgraph'",
                        )
                    )
                else:
                    subgraph_depth -= 1

            # Check unquoted special chars ()[]{}:; inside flowchart node labels
            # Match node definitions like ID[...], ID(...), ID{...} outside style/classDef/click/linkStyle
            if not re.match(r"^(?:style|classDef|class|click|linkStyle|subgraph|direction|end)\b", unquoted):
                # Check balanced brackets on unquoted line (allowing [/.../], [\...\], etc.)
                stack: List[str] = []
                pairs = {"(": ")", "[": "]", "{": "}"}
                closers = {")": "(", "]": "[", "}": "{"}
                for ch in unquoted:
                    if ch in pairs:
                        stack.append(ch)
                    elif ch in closers:
                        if not stack or stack[-1] != closers[ch]:
                            # Note: asymmetric flag nodes like A>label] exist in Mermaid
                            if not (ch == "]" and ">" in unquoted):
                                issues.append(
                                    Issue(
                                        8,
                                        "Mermaid Syntax Check",
                                        "error",
                                        source_path,
                                        cur_line,
                                        f"Unbalanced delimiter {ch!r} in Mermaid node/edge statement",
                                    )
                                )
                            break
                        stack.pop()
                if stack:
                    issues.append(
                        Issue(
                            8,
                            "Mermaid Syntax Check",
                            "error",
                            source_path,
                            cur_line,
                            f"Unclosed delimiter {stack[-1]!r} in Mermaid statement",
                        )
                    )

                # Inspect raw node labels like ID[label], ID(label), ID{label} (non-quoted)
                label_shapes: List[Tuple[str, str]] = [
                    ("[[", "]]"),
                    ("((", "))"),
                    ("([", "])"),
                    ("[(", ")]"),
                    ("{{", "}}"),
                    ("[", "]"),
                    ("(", ")"),
                    ("{", "}"),
                ]
                pos = 0
                slen = len(s)
                while pos < slen:
                    if s[pos] == '"':
                        pos += 1
                        while pos < slen:
                            if s[pos] == "\\" and pos + 1 < slen:
                                pos += 2
                                continue
                            if s[pos] == '"':
                                pos += 1
                                break
                            pos += 1
                        continue
                    # Match identifier followed immediately by a shape opener
                    if (s[pos].isalnum() or s[pos] == "_") and (
                        pos == 0 or not (s[pos - 1].isalnum() or s[pos - 1] in "_->")
                    ):
                        id_start = pos
                        while pos < slen and (s[pos].isalnum() or s[pos] == "_"):
                            pos += 1
                        matched_shape: Optional[Tuple[str, str]] = None
                        for op, cl in label_shapes:
                            if s.startswith(op, pos):
                                matched_shape = (op, cl)
                                break
                        if matched_shape is not None:
                            op, cl = matched_shape
                            inner_start = pos + len(op)
                            k = inner_start
                            in_q = False
                            found_end = -1
                            # Scan until matching closer (respecting quotes)
                            op_char = op[0]
                            cl_char = cl[-1]
                            nest = 1 if len(op) == 1 else 0
                            while k < slen:
                                if in_q:
                                    if s[k] == "\\" and k + 1 < slen:
                                        k += 2
                                        continue
                                    if s[k] == '"':
                                        in_q = False
                                    k += 1
                                    continue
                                if s[k] == '"':
                                    in_q = True
                                    k += 1
                                    continue
                                if len(op) == 2:
                                    if s.startswith(cl, k):
                                        found_end = k
                                        break
                                else:
                                    if s[k] == op_char and op_char != cl_char:
                                        nest += 1
                                    elif s[k] == cl_char:
                                        nest -= 1
                                        if nest == 0:
                                            found_end = k
                                            break
                                k += 1
                            if found_end != -1:
                                inner = s[inner_start:found_end]
                                inner_s = inner.strip()
                                is_quoted = (
                                    len(inner_s) >= 2
                                    and inner_s.startswith('"')
                                    and inner_s.endswith('"')
                                )
                                if not is_quoted and op == "[" and len(inner_s) >= 2 and inner_s[0] in ("/", "\\") and inner_s[-1] in ("/", "\\"):
                                    sub_s = inner_s[1:-1].strip()
                                    if len(sub_s) >= 2 and sub_s.startswith('"') and sub_s.endswith('"'):
                                        is_quoted = True
                                    else:
                                        inner_s = sub_s
                                if not is_quoted:
                                    bad_chars = [c for c in "()[]{}:;" if c in inner_s]
                                    if bad_chars:
                                        full_node = s[id_start : found_end + len(cl)]
                                        issues.append(
                                            Issue(
                                                8,
                                                "Mermaid Syntax Check",
                                                "error",
                                                source_path,
                                                cur_line,
                                                f"Unquoted special character(s) {''.join(sorted(set(bad_chars)))!r} inside Mermaid node label {full_node!r}; wrap label in double quotes",
                                            )
                                        )
                                pos = found_end + len(cl)
                                continue
                    pos += 1

                # Check invalid arrow typos
                if re.search(r"(?:->->|--->|<--<)", unquoted):
                    issues.append(
                        Issue(
                            8,
                            "Mermaid Syntax Check",
                            "error",
                            source_path,
                            cur_line,
                            "Invalid Mermaid arrow syntax",
                        )
                    )

        elif header_type == "sequenceDiagram":
            if re.match(r"^(?:alt|loop|opt|par|critical|break|rect|box)\b", unquoted):
                seq_block_depth += 1
            elif unquoted == "end":
                if seq_block_depth == 0:
                    issues.append(
                        Issue(
                            8,
                            "Mermaid Syntax Check",
                            "error",
                            source_path,
                            cur_line,
                            "Unmatched 'end' in sequenceDiagram",
                        )
                    )
                else:
                    seq_block_depth -= 1

        elif header_type in ("stateDiagram", "stateDiagram-v2", "classDiagram", "erDiagram"):
            brace_depth += unquoted.count("{") - unquoted.count("}")
            if brace_depth < 0:
                issues.append(
                    Issue(
                        8,
                        "Mermaid Syntax Check",
                        "error",
                        source_path,
                        cur_line,
                        "Unmatched '}' in Mermaid diagram",
                    )
                )
                brace_depth = 0

    if subgraph_depth > 0:
        issues.append(
            Issue(
                8,
                "Mermaid Syntax Check",
                "error",
                source_path,
                start_line,
                f"Unclosed 'subgraph' block ({subgraph_depth} missing 'end')",
            )
        )
    if seq_block_depth > 0:
        issues.append(
            Issue(
                8,
                "Mermaid Syntax Check",
                "error",
                source_path,
                start_line,
                f"Unclosed sequenceDiagram block ({seq_block_depth} missing 'end')",
            )
        )
    if brace_depth > 0:
        issues.append(
            Issue(
                8,
                "Mermaid Syntax Check",
                "error",
                source_path,
                start_line,
                f"Unclosed '{{' block ({brace_depth} missing '}}')",
            )
        )

    return issues


def check_external_urls(urls: Set[str]) -> Dict[str, Any]:
    """Check external HTTP(S) URLs, separating permanent 404/410 from transient issues."""
    permanent_failures: List[Dict[str, Any]] = []
    transient_failures: List[Dict[str, Any]] = []
    ok_count = 0

    for url in sorted(urls):
        status_code: Optional[int] = None
        err_msg: Optional[str] = None
        for method in ("HEAD", "GET"):
            req = urllib.request.Request(
                url,
                method=method,
                headers={"User-Agent": "apollo-architecture-vault-validator/1.0"},
            )
            try:
                with urllib.request.urlopen(req, timeout=10) as resp:
                    status_code = resp.status
                    break
            except urllib.error.HTTPError as e:
                status_code = e.code
                err_msg = f"HTTP {e.code}"
                if method == "HEAD" and e.code in (403, 405, 501):
                    continue
                break
            except (urllib.error.URLError, TimeoutError, OSError) as e:
                err_msg = str(e)
                break

        if status_code is not None and 200 <= status_code < 400:
            ok_count += 1
        elif status_code in (404, 410):
            permanent_failures.append({"url": url, "status": status_code, "error": err_msg})
        else:
            transient_failures.append({"url": url, "status": status_code, "error": err_msg})

    return {
        "checked": len(urls),
        "ok": ok_count,
        "permanent_failures": permanent_failures,
        "transient_failures": transient_failures,
    }


def validate_vault(
    root: Path, check_external_links: bool = False
) -> Dict[str, Any]:
    root = root.resolve()
    book_dir = root / "book"
    ref_dir = root / "reference"

    issues: List[Issue] = []
    check_map: Dict[int, CheckResult] = {
        1: CheckResult(1, "Repository Root Integrity"),
        2: CheckResult(2, "Broken Internal Wikilinks"),
        3: CheckResult(3, "Ambiguous Note Names"),
        4: CheckResult(4, "Missing Embedded Assets"),
        5: CheckResult(5, "Broken Relative Links"),
        6: CheckResult(6, "Invalid YAML Frontmatter"),
        7: CheckResult(7, "Malformed Markdown"),
        8: CheckResult(8, "Mermaid Syntax Check"),
        9: CheckResult(9, "Unresolved References"),
        10: CheckResult(10, "Missing Source Attribution"),
        11: CheckResult(11, "Orphan Notes"),
        12: CheckResult(12, "Duplicate Assets"),
        13: CheckResult(13, "Invalid Navigation Links"),
        14: CheckResult(14, "Incomplete Chapters & Placeholder Content"),
        15: CheckResult(15, "Missing Source Provenance"),
        16: CheckResult(16, "Source Code Checksum Verification"),
    }

    # --- Check 1: Repository Root Integrity ---
    missing_files = [name for name in REQUIRED_ROOT_FILES if not (root / name).is_file()]
    missing_dirs = [name for name in REQUIRED_ROOT_DIRS if not (root / name).is_dir()]
    check_map[1].details["required_files"] = list(REQUIRED_ROOT_FILES)
    check_map[1].details["required_dirs"] = list(REQUIRED_ROOT_DIRS)
    for name in missing_files:
        issues.append(
            Issue(1, "Repository Root Integrity", "error", name, None, f"Required root file {name!r} is missing")
        )
    for name in missing_dirs:
        issues.append(
            Issue(1, "Repository Root Integrity", "error", name, None, f"Required root directory {name!r} is missing")
        )

    # Discover files in book/
    if not book_dir.is_dir():
        issues.append(
            Issue(2, "Broken Internal Wikilinks", "error", "book", None, "book/ directory does not exist")
        )
        md_files: List[Path] = []
        all_sections: Set[str] = set()
    else:
        all_sections = {p.name for p in book_dir.iterdir() if p.is_dir() and not p.name.startswith(".")}
        md_files = sorted(
            p
            for p in book_dir.rglob("*.md")
            if ".obsidian" not in p.relative_to(book_dir).parts
        )

    # --- Parse all notes + Check 6 & Check 7 ---
    notes: List[ParsedNote] = []
    for md_path in md_files:
        note, scan_issues = scan_note(md_path, book_dir, root)
        issues.extend(scan_issues)
        issues.extend(validate_frontmatter_schema(note, all_sections))
        notes.append(note)

    # --- Check 3: Ambiguous Note Names ---
    stem_to_notes: Dict[str, List[ParsedNote]] = {}
    stem_ci_to_notes: Dict[str, List[ParsedNote]] = {}
    rel_no_ext_to_note: Dict[str, ParsedNote] = {}
    for note in notes:
        stem = note.path.stem
        stem_to_notes.setdefault(stem, []).append(note)
        stem_ci_to_notes.setdefault(stem.lower(), []).append(note)
        rel_no_ext = note.rel_book[:-3] if note.rel_book.endswith(".md") else note.rel_book
        rel_no_ext_to_note[rel_no_ext] = note

    for stem, group in sorted(stem_ci_to_notes.items()):
        if len(group) > 1:
            paths = ", ".join(n.rel_book for n in group)
            for n in group:
                issues.append(
                    Issue(
                        3,
                        "Ambiguous Note Names",
                        "error",
                        n.rel_root,
                        None,
                        f"Duplicate .md stem {n.path.stem!r} across book/: {paths}",
                    )
                )
    check_map[3].details["total_notes"] = len(notes)

    # Index non-md assets inside book/ (for Check 4 & Check 12)
    all_book_files: List[Path] = []
    if book_dir.is_dir():
        all_book_files = sorted(
            p
            for p in book_dir.rglob("*")
            if p.is_file() and ".obsidian" not in p.relative_to(book_dir).parts
        )
    book_rel_map: Dict[str, Path] = {
        p.relative_to(book_dir).as_posix(): p for p in all_book_files
    }
    book_name_map: Dict[str, List[Path]] = {}
    for p in all_book_files:
        book_name_map.setdefault(p.name, []).append(p)
        book_name_map.setdefault(p.name.lower(), []).append(p)

    # Helper to resolve a wikilink target string (without |alias)
    def resolve_wikilink_target(
        source_note: ParsedNote, target: str
    ) -> Tuple[Optional[ParsedNote], Optional[str], Optional[str]]:
        """Returns (resolved_note, heading_or_block_part, error_msg)."""
        if "#" in target:
            note_part, anchor_part = target.split("#", 1)
        else:
            note_part, anchor_part = target, None
        note_part = note_part.strip()
        anchor_part = anchor_part.strip() if anchor_part is not None else None

        if note_part == "":
            return source_note, anchor_part, None

        clean = note_part[:-3] if note_part.lower().endswith(".md") else note_part
        if "/" in clean:
            # Explicit vault-relative path
            cand = rel_no_ext_to_note.get(clean)
            if cand is None:
                # Case-insensitive fallback
                for k, v in rel_no_ext_to_note.items():
                    if k.lower() == clean.lower():
                        cand = v
                        break
            if cand is None:
                return None, anchor_part, f"Broken wikilink target {target!r} (path not found in book/)"
            return cand, anchor_part, None

        matches = stem_to_notes.get(clean)
        if not matches:
            matches = stem_ci_to_notes.get(clean.lower(), [])
        if not matches:
            return None, anchor_part, f"Broken wikilink target {target!r} (no matching note in book/)"
        if len(matches) > 1:
            return None, anchor_part, f"Ambiguous wikilink target {target!r} matches multiple notes"
        return matches[0], anchor_part, None

    def heading_exists(target_note: ParsedNote, anchor: str) -> bool:
        if not anchor:
            return True
        if anchor.startswith("^"):
            return anchor[1:].lower() in target_note.block_ids
        # Handle nested Heading#Subheading by checking last component
        sub = anchor.split("#")[-1].strip()
        sub_lower = sub.lower()
        sub_norm = strip_inline_markdown(sub).lower()
        sub_slug = slugify_heading(sub)
        return (
            sub_lower in target_note.headings_exact
            or sub_norm in target_note.headings_norm
            or (bool(sub_slug) and sub_slug in target_note.headings_slug)
        )

    # Graph adjacency for Check 11
    in_degree: Dict[str, int] = {n.rel_book: 0 for n in notes}
    referenced_refs: Set[Tuple[str, int, str]] = set()  # (source_rel_root, line, ref_id)
    external_urls: Set[str] = set()

    # --- Check 2, 4, 5, 8, 9, 10, 11, 13, 14 per-note ---
    for note in notes:
        # Check 2: Wikilinks
        for line_no, raw_inner, target in note.wikilinks:
            if not target:
                issues.append(
                    Issue(2, "Broken Internal Wikilinks", "error", note.rel_root, line_no, "Empty wikilink '[[]]'")
                )
                continue
            resolved, anchor, err_msg = resolve_wikilink_target(note, target)
            if err_msg:
                issues.append(
                    Issue(2, "Broken Internal Wikilinks", "error", note.rel_root, line_no, err_msg)
                )
            elif resolved is not None:
                if anchor and not heading_exists(resolved, anchor):
                    issues.append(
                        Issue(
                            2,
                            "Broken Internal Wikilinks",
                            "error",
                            note.rel_root,
                            line_no,
                            f"Broken wikilink heading/block anchor '#{anchor}' in {resolved.rel_book}",
                        )
                    )
                if resolved.rel_book != note.rel_book:
                    in_degree[resolved.rel_book] += 1

            # Collect [[REF-*]] for Check 9
            note_part = target.split("#", 1)[0].strip()
            if "/" in note_part:
                note_part = note_part.rsplit("/", 1)[-1]
            if note_part.upper().startswith("REF-"):
                referenced_refs.add((note.rel_root, line_no, note_part))

        # Check frontmatter sources for Check 9 and prev/next for graph & Check 13
        if note.frontmatter:
            srcs = note.frontmatter.get("sources")
            if isinstance(srcs, list):
                for s in srcs:
                    if isinstance(s, str) and s.upper().startswith("REF-"):
                        referenced_refs.add((note.rel_root, 1, s))
            for nav_k in ("prev", "next"):
                nv = note.frontmatter.get(nav_k)
                if isinstance(nv, str) and nv.startswith("[[") and nv.endswith("]]"):
                    nav_target = nv[2:-2].split("|", 1)[0].strip()
                    resolved_nav, _, _ = resolve_wikilink_target(note, nav_target)
                    if resolved_nav is not None and resolved_nav.rel_book != note.rel_book:
                        in_degree[resolved_nav.rel_book] += 1

        # Check 4: Embedded assets ![[...]]
        for line_no, raw_inner, target in note.embeds:
            if not target:
                issues.append(
                    Issue(4, "Missing Embedded Assets", "error", note.rel_root, line_no, "Empty embed '![[]]'")
                )
                continue
            if target.startswith("../") or target.startswith("..\\"):
                issues.append(
                    Issue(
                        4,
                        "Missing Embedded Assets",
                        "error",
                        note.rel_root,
                        line_no,
                        f"Embed {target!r} points outside book/ vault; use standard Markdown link for reference/",
                    )
                )
                continue

            target_no_anchor = target.split("#", 1)[0].strip()
            resolved_asset: Optional[Path] = None
            if "/" in target_no_anchor:
                resolved_asset = book_rel_map.get(target_no_anchor)
                if resolved_asset is None:
                    # Also try .md transclusion
                    resolved_asset = book_rel_map.get(target_no_anchor + ".md")
            else:
                cands = book_name_map.get(target_no_anchor) or book_name_map.get(
                    target_no_anchor.lower()
                )
                if cands:
                    # Prefer unique path
                    unique_cands = sorted(set(cands))
                    resolved_asset = unique_cands[0]
                else:
                    # Maybe note transclusion ![[Note Name]]
                    resolved_n, _, _ = resolve_wikilink_target(note, target)
                    if resolved_n is not None:
                        resolved_asset = resolved_n.path
                        if resolved_n.rel_book != note.rel_book:
                            in_degree[resolved_n.rel_book] += 1

            if resolved_asset is None or not resolved_asset.is_file():
                issues.append(
                    Issue(
                        4,
                        "Missing Embedded Assets",
                        "error",
                        note.rel_root,
                        line_no,
                        f"Embedded asset {target!r} not found in book/",
                    )
                )
            elif resolved_asset.stat().st_size == 0:
                issues.append(
                    Issue(
                        4,
                        "Missing Embedded Assets",
                        "error",
                        note.rel_root,
                        line_no,
                        f"Embedded asset {target!r} is 0 bytes",
                    )
                )

            # Check 10b: Image embed caption + provenance within 5 lines
            is_exempt_section = (
                note.section.startswith("99 - ") or note.section.startswith("40 - ")
            )
            ext = Path(target_no_anchor).suffix.lower()
            is_image_embed = ext in IMAGE_EXTENSIONS or (
                resolved_asset is not None and resolved_asset.suffix.lower() in IMAGE_EXTENSIONS
            )
            if is_image_embed and not is_exempt_section:
                window_start = line_no  # 1-based line_no; next line is index line_no
                window_lines = note.raw_lines[window_start : window_start + 5]
                window_text = "\n".join(window_lines)
                has_prov = bool(
                    re.search(r"\b(?:provenance|attribution|source)\b", window_text, re.IGNORECASE)
                    or "[[REF-" in window_text
                )
                has_caption = bool(
                    re.search(
                        r"\b(?:figure|fig\.|diagram|illustration|photo)\b",
                        window_text,
                        re.IGNORECASE,
                    )
                )
                if not (has_prov and has_caption):
                    issues.append(
                        Issue(
                            10,
                            "Missing Source Attribution",
                            "error",
                            note.rel_root,
                            line_no,
                            f"Image embed ![[{target}]] lacks figure caption + provenance line within 5 lines",
                        )
                    )

        # Check 5: Standard Markdown relative links
        for line_no, label, target, has_unencoded_space in note.md_links:
            if has_unencoded_space:
                issues.append(
                    Issue(
                        5,
                        "Broken Relative Links",
                        "error",
                        note.rel_root,
                        line_no,
                        f"Markdown link destination {target!r} contains unencoded whitespace (use '%20' or '<...>')",
                    )
                )
                continue
            lower_t = target.lower()
            if lower_t.startswith(("http://", "https://")):
                external_urls.add(target)
                continue
            if lower_t.startswith(("mailto:", "tel:", "obsidian://")) or target.startswith("#"):
                continue

            target_no_anchor = target.split("#", 1)[0]
            if not target_no_anchor:
                continue
            unquoted = urllib.parse.unquote(target_no_anchor)
            resolved_path = (note.path.parent / unquoted).resolve()
            try:
                resolved_path.relative_to(root)
            except ValueError:
                issues.append(
                    Issue(
                        5,
                        "Broken Relative Links",
                        "error",
                        note.rel_root,
                        line_no,
                        f"Relative link {target!r} escapes repository root",
                    )
                )
                continue

            if not resolved_path.exists():
                issues.append(
                    Issue(
                        5,
                        "Broken Relative Links",
                        "error",
                        note.rel_root,
                        line_no,
                        f"Broken relative link {target!r} (resolved to {resolved_path.relative_to(root)})",
                    )
                )
            elif resolved_path.is_file() and resolved_path.suffix.lower() == ".md":
                try:
                    target_rel_book = resolved_path.relative_to(book_dir).as_posix()
                    if target_rel_book in in_degree and target_rel_book != note.rel_book:
                        in_degree[target_rel_book] += 1
                except ValueError:
                    pass

        # Check 8: Inline Mermaid blocks
        for m_line, m_content in note.mermaid_blocks:
            issues.extend(lint_mermaid_block(m_content, note.rel_root, m_line))

        # Check 10a: Substantive notes in 01-20 and 30-36 must have at least one [[REF-...]]
        chap_m = re.match(r"^(\d{2}) - ", note.section)
        note_type = note.frontmatter.get("type") if note.frontmatter else None
        if chap_m:
            sec_num = int(chap_m.group(1))
            if (1 <= sec_num <= 20 or 30 <= sec_num <= 36) and note_type in SUBSTANTIVE_TYPES:
                has_ref = any(
                    t.split("#", 1)[0].rsplit("/", 1)[-1].upper().startswith("REF-")
                    for _, _, t in note.wikilinks
                )
                if not has_ref:
                    issues.append(
                        Issue(
                            10,
                            "Missing Source Attribution",
                            "error",
                            note.rel_root,
                            None,
                            f"Substantive note in {note.section} has no [[REF-...]] citation",
                        )
                    )

        # Collect bare URLs from REF-* notes for --check-external-links
        if note.section == "92 - References" and note.path.stem.upper().startswith("REF-"):
            for _, masked_l in note.masked_non_fence_lines:
                for um in BARE_URL_RE.finditer(masked_l):
                    raw_u = trim_trailing_url_punct(um.group(0))
                    if raw_u:
                        external_urls.add(raw_u)

        # Check 14a: Placeholders & drafting self-talk outside code blocks/spans
        note_status = note.frontmatter.get("status") if note.frontmatter else None
        is_gap_note = (
            note_status == "open-question"
            or "transcription" in note.path.stem.lower()
            or note.rel_book == "99 - Project Administration/OPEN-QUESTIONS.md"
        )
        is_full_listings = "Full Listings" in note.path.relative_to(book_dir).parts
        is_ch_01_20 = bool(chap_m and 1 <= int(chap_m.group(1)) <= 20)
        if not is_gap_note:
            for line_no, masked_l in note.masked_non_fence_lines:
                for p_name, p_re in PLACEHOLDER_PATTERNS:
                    if p_re.search(masked_l):
                        issues.append(
                            Issue(
                                14,
                                "Incomplete Chapters & Placeholder Content",
                                "error",
                                note.rel_root,
                                line_no,
                                f"Placeholder marker {p_name!r} found",
                            )
                        )
        if not is_full_listings:
            for line_no, masked_l in note.masked_non_fence_lines:
                for st_name, st_re in SELF_TALK_PATTERNS:
                    if st_re.search(masked_l):
                        issues.append(
                            Issue(
                                14,
                                "Incomplete Chapters & Placeholder Content",
                                "error",
                                note.rel_root,
                                line_no,
                                f"Raw {st_name} found in vault prose",
                            )
                        )
                if is_ch_01_20 and CANONICAL_REGISTRY_RE.search(masked_l):
                    issues.append(
                        Issue(
                            14,
                            "Incomplete Chapters & Placeholder Content",
                            "error",
                            note.rel_root,
                            line_no,
                            "Internal project reference 'Canonical Registry' found inside chapter prose (01-20)",
                        )
                    )

    # --- Check 8b: .mmd files in book/91 - Diagrams/ and optional mmdc ---
    diagrams_dir = book_dir / "91 - Diagrams"
    mmd_files: List[Path] = sorted(diagrams_dir.rglob("*.mmd")) if diagrams_dir.is_dir() else []
    for mmd in mmd_files:
        rel_mmd = mmd.relative_to(root).as_posix()
        mmd_text = mmd.read_text(encoding="utf-8", errors="replace")
        issues.extend(lint_mermaid_block(mmd_text, rel_mmd, 1))

    mmdc_path = shutil.which("mmdc")
    mermaid_total = sum(len(n.mermaid_blocks) for n in notes) + len(mmd_files)
    check_map[8].details["mermaid_blocks_checked"] = mermaid_total
    if mmdc_path:
        check_map[8].details["mmdc"] = mmdc_path
        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_root = Path(tmpdir)
            mmd_inputs: List[Tuple[str, int, Path]] = []
            for mmd in mmd_files:
                mmd_inputs.append((mmd.relative_to(root).as_posix(), 1, mmd))
            idx_counter = 0
            for note in notes:
                for m_line, m_content in note.mermaid_blocks:
                    idx_counter += 1
                    tmp_mmd = tmp_root / f"block_{idx_counter}.mmd"
                    tmp_mmd.write_text(m_content, encoding="utf-8")
                    mmd_inputs.append((note.rel_root, m_line, tmp_mmd))
            for src_path, src_line, mmd_file in mmd_inputs:
                out_svg = tmp_root / f"{mmd_file.stem}.svg"
                proc = subprocess.run(
                    [mmdc_path, "-i", str(mmd_file), "-o", str(out_svg)],
                    capture_output=True,
                    text=True,
                    timeout=30,
                )
                if proc.returncode != 0:
                    issues.append(
                        Issue(
                            8,
                            "Mermaid Syntax Check",
                            "error",
                            src_path,
                            src_line,
                            f"mmdc failed: {(proc.stderr or proc.stdout).strip()[:200]}",
                        )
                    )
    else:
        check_map[8].details["mmdc"] = (
            "mmdc not installed locally — validated via automated Mermaid syntax linter"
        )

    # --- Check 9: Unresolved References ---
    ref_dir_vault = book_dir / "92 - References"
    ref_notes: Dict[str, ParsedNote] = {}
    for note in notes:
        if note.section == "92 - References" and note.path.stem.upper().startswith("REF-"):
            ref_notes[note.path.stem] = note

    for src_root_path, line_no, ref_id in sorted(referenced_refs):
        if ref_id not in ref_notes:
            issues.append(
                Issue(
                    9,
                    "Unresolved References",
                    "error",
                    src_root_path,
                    line_no,
                    f"Reference [[{ref_id}]] does not resolve to book/92 - References/{ref_id}.md",
                )
            )

    for ref_id, rnote in sorted(ref_notes.items()):
        # Extract key/value fields from headings, bullets, or tables
        body_lower_lines = rnote.body.splitlines()
        present_labels: Dict[str, str] = {}
        for bl in body_lower_lines:
            # Bullet or plain line: "- **Title:** value" or "**Title**: value"
            m_kv = re.match(r"^\s*(?:[-*]\s*)?\*{0,2}([A-Za-z0-9 /_-]+?)\*{0,2}\s*:\*{0,2}\s*(.*)$", bl)
            if m_kv:
                k_norm = " ".join(m_kv.group(1).strip().lower().split())
                v_norm = m_kv.group(2).strip()
                present_labels[k_norm] = v_norm
                continue
            # Markdown table row: "| Field | Value |"
            m_tbl = re.match(r"^\s*\|\s*\*{0,2}([A-Za-z0-9 /_-]+?)\*{0,2}\s*\|\s*(.*?)\s*\|\s*$", bl)
            if m_tbl:
                k_norm = " ".join(m_tbl.group(1).strip().lower().split())
                v_norm = m_tbl.group(2).strip()
                if k_norm and not set(k_norm) <= {"-", ":"}:
                    present_labels[k_norm] = v_norm

        for canonical_label, aliases in REQUIRED_REF_FIELDS:
            found_val: Optional[str] = None
            for al in aliases:
                if al in present_labels:
                    found_val = present_labels[al]
                    break
            if found_val is None or found_val == "":
                issues.append(
                    Issue(
                        9,
                        "Unresolved References",
                        "error",
                        rnote.rel_root,
                        None,
                        f"Reference note {ref_id} missing or empty required field {canonical_label!r}",
                    )
                )
    check_map[9].details["ref_notes_count"] = len(ref_notes)
    check_map[9].details["cited_refs_count"] = len({r[2] for r in referenced_refs})

    # --- Check 11: Orphan Notes ---
    orphans: List[str] = []
    for note in notes:
        if note.rel_book == "00 - Start Here/The Architecture of Apollo.md":
            continue
        if note.section == "99 - Project Administration":
            continue
        if in_degree.get(note.rel_book, 0) < 1:
            orphans.append(note.rel_book)
            issues.append(
                Issue(
                    11,
                    "Orphan Notes",
                    "error",
                    note.rel_root,
                    None,
                    f"Orphan note (in_degree=0): {note.rel_book}",
                )
            )
    check_map[11].details["orphan_count"] = len(orphans)

    # --- Check 12: Duplicate Assets ---
    asset_dirs = [book_dir / "90 - Images", book_dir / "91 - Diagrams"]
    asset_files: List[Path] = []
    for ad in asset_dirs:
        if ad.is_dir():
            asset_files.extend(sorted(p for p in ad.rglob("*") if p.is_file() and not p.name.startswith(".")))

    asset_name_map: Dict[str, List[Path]] = {}
    asset_hash_map: Dict[str, List[Path]] = {}
    for af in asset_files:
        asset_name_map.setdefault(af.name.lower(), []).append(af)
        asset_hash_map.setdefault(sha256_file(af), []).append(af)

    for lname, group in sorted(asset_name_map.items()):
        if len(group) > 1:
            rels = ", ".join(p.relative_to(root).as_posix() for p in group)
            issues.append(
                Issue(
                    12,
                    "Duplicate Assets",
                    "error",
                    group[0].relative_to(root).as_posix(),
                    None,
                    f"Duplicate asset filename {group[0].name!r}: {rels}",
                )
            )
    for digest, group in sorted(asset_hash_map.items()):
        if len(group) > 1:
            rels = ", ".join(p.relative_to(root).as_posix() for p in group)
            issues.append(
                Issue(
                    12,
                    "Duplicate Assets",
                    "error",
                    group[0].relative_to(root).as_posix(),
                    None,
                    f"Duplicate asset content SHA-256 ({digest[:12]}...): {rels}",
                )
            )
    check_map[12].details["total_assets"] = len(asset_files)

    # --- Check 13: Invalid Navigation Links ---
    chapter_notes_by_num: Dict[int, List[ParsedNote]] = {}
    for note in notes:
        cm = re.match(r"^(\d{2}) - ", note.section)
        if cm:
            cnum = int(cm.group(1))
            if 1 <= cnum <= 20:
                chapter_notes_by_num.setdefault(cnum, []).append(note)

    for cnum in range(1, 21):
        cnotes = chapter_notes_by_num.get(cnum, [])
        if not cnotes:
            continue
        ch_indices = [
            n for n in cnotes if n.frontmatter and n.frontmatter.get("type") == "chapter-index"
        ]
        ch_index_stem = ch_indices[0].path.stem if ch_indices else None
        if len(ch_indices) != 1:
            issues.append(
                Issue(
                    13,
                    "Invalid Navigation Links",
                    "error",
                    cnotes[0].rel_root,
                    None,
                    f"Chapter {cnum:02d} must have exactly 1 chapter-index note, found {len(ch_indices)}",
                )
            )

        max_order = max(
            (
                n.frontmatter.get("order", 0)
                for n in cnotes
                if n.frontmatter and isinstance(n.frontmatter.get("order"), int)
            ),
            default=0,
        )

        for n in cnotes:
            fm = n.frontmatter or {}
            ntype = fm.get("type")
            if ntype not in ("chapter-index", "technical-note"):
                continue

            body_wikilink_targets = set()
            for _, _, t in n.wikilinks:
                tp = t.split("#", 1)[0].strip()
                if "/" in tp:
                    tp = tp.rsplit("/", 1)[-1]
                if tp.lower().endswith(".md"):
                    tp = tp[:-3]
                body_wikilink_targets.add(tp.lower())

            if "table of contents" not in body_wikilink_targets:
                issues.append(
                    Issue(
                        13,
                        "Invalid Navigation Links",
                        "error",
                        n.rel_root,
                        None,
                        "Missing [[Table of Contents]] navigation link in note body",
                    )
                )

            if ntype == "technical-note" and ch_index_stem:
                if ch_index_stem.lower() not in body_wikilink_targets:
                    issues.append(
                        Issue(
                            13,
                            "Invalid Navigation Links",
                            "error",
                            n.rel_root,
                            None,
                            f"Missing chapter index link [[{ch_index_stem}]] in note body",
                        )
                    )

            prev_val = fm.get("prev")
            next_val = fm.get("next")
            order_val = fm.get("order")

            if prev_val is None:
                if not (cnum == 1 and ntype == "chapter-index"):
                    issues.append(
                        Issue(
                            13,
                            "Invalid Navigation Links",
                            "error",
                            n.rel_root,
                            1,
                            "'prev: null' is only allowed on Chapter 01 index",
                        )
                    )
            elif isinstance(prev_val, str) and prev_val.startswith("[[") and prev_val.endswith("]]"):
                pt = prev_val[2:-2].split("|", 1)[0].strip()
                res_p, _, err_p = resolve_wikilink_target(n, pt)
                if err_p or res_p is None:
                    issues.append(
                        Issue(
                            13,
                            "Invalid Navigation Links",
                            "error",
                            n.rel_root,
                            1,
                            f"Invalid frontmatter prev target {prev_val!r}",
                        )
                    )
                else:
                    if res_p.path.stem.lower() not in body_wikilink_targets:
                        issues.append(
                            Issue(
                                13,
                                "Invalid Navigation Links",
                                "error",
                                n.rel_root,
                                None,
                                f"Note body missing Prev link [[{res_p.path.stem}]] matching frontmatter",
                            )
                        )

            if next_val is None:
                if not (cnum == 20 and isinstance(order_val, int) and order_val == max_order):
                    issues.append(
                        Issue(
                            13,
                            "Invalid Navigation Links",
                            "error",
                            n.rel_root,
                            1,
                            "'next: null' is only allowed on Chapter 20's final note",
                        )
                    )
            elif isinstance(next_val, str) and next_val.startswith("[[") and next_val.endswith("]]"):
                nt = next_val[2:-2].split("|", 1)[0].strip()
                res_n, _, err_n = resolve_wikilink_target(n, nt)
                if err_n or res_n is None:
                    issues.append(
                        Issue(
                            13,
                            "Invalid Navigation Links",
                            "error",
                            n.rel_root,
                            1,
                            f"Invalid frontmatter next target {next_val!r}",
                        )
                    )
                else:
                    if res_n.path.stem.lower() not in body_wikilink_targets:
                        issues.append(
                            Issue(
                                13,
                                "Invalid Navigation Links",
                                "error",
                                n.rel_root,
                                None,
                                f"Note body missing Next link [[{res_n.path.stem}]] matching frontmatter",
                            )
                        )

    # Check 13b: End-to-end Prev/Next chain continuity across 01-20
    chain_notes: List[ParsedNote] = []
    for cnum in range(1, 21):
        cnotes = chapter_notes_by_num.get(cnum, [])
        seen_orders: Dict[int, ParsedNote] = {}
        for n in cnotes:
            fm = n.frontmatter or {}
            ntype = fm.get("type")
            if ntype not in ("chapter-index", "technical-note"):
                continue
            chain_notes.append(n)
            ord_val = fm.get("order")
            if isinstance(ord_val, int) and not isinstance(ord_val, bool):
                if ord_val in seen_orders:
                    issues.append(
                        Issue(
                            13,
                            "Invalid Navigation Links",
                            "error",
                            n.rel_root,
                            1,
                            f"Duplicate 'order: {ord_val}' in Chapter {cnum:02d} (also in {seen_orders[ord_val].rel_book})",
                        )
                    )
                else:
                    seen_orders[ord_val] = n

    if chain_notes:
        def resolve_fm_nav(src: ParsedNote, raw_val: Any) -> Optional[ParsedNote]:
            if not (isinstance(raw_val, str) and raw_val.startswith("[[") and raw_val.endswith("]]")):
                return None
            tgt = raw_val[2:-2].split("|", 1)[0].strip()
            res, _, err = resolve_wikilink_target(src, tgt)
            return None if err else res

        expected_seq = sorted(
            chain_notes,
            key=lambda x: (
                int((x.frontmatter or {}).get("chapter") or 0),
                int((x.frontmatter or {}).get("order") or 0),
                x.rel_book,
            ),
        )
        chain_set = {n.rel_book for n in chain_notes}

        # Check prev/next symmetry across all chain notes
        for n in expected_seq:
            fm = n.frontmatter or {}
            nxt = resolve_fm_nav(n, fm.get("next"))
            prv = resolve_fm_nav(n, fm.get("prev"))
            if nxt is not None:
                if nxt.rel_book not in chain_set:
                    issues.append(
                        Issue(
                            13,
                            "Invalid Navigation Links",
                            "error",
                            n.rel_root,
                            1,
                            f"Frontmatter 'next' points outside 01-20 chain: {nxt.rel_book}",
                        )
                    )
                else:
                    nxt_prev = resolve_fm_nav(nxt, (nxt.frontmatter or {}).get("prev"))
                    if nxt_prev is None or nxt_prev.rel_book != n.rel_book:
                        issues.append(
                            Issue(
                                13,
                                "Invalid Navigation Links",
                                "error",
                                n.rel_root,
                                1,
                                f"Asymmetric Prev/Next link: {n.rel_book} -> next {nxt.rel_book}, but {nxt.rel_book}.prev is {nxt_prev.rel_book if nxt_prev else None}",
                            )
                        )
            if prv is not None and prv.rel_book not in chain_set:
                issues.append(
                    Issue(
                        13,
                        "Invalid Navigation Links",
                        "error",
                        n.rel_root,
                        1,
                        f"Frontmatter 'prev' points outside 01-20 chain: {prv.rel_book}",
                    )
                )

        # Walk forward from Chapter 01 index (prev: null)
        start_cands = [
            n
            for n in expected_seq
            if (n.frontmatter or {}).get("chapter") == 1
            and (n.frontmatter or {}).get("type") == "chapter-index"
        ]
        if start_cands:
            cur: Optional[ParsedNote] = start_cands[0]
            visited_order: List[str] = []
            visited_set: Set[str] = set()
            while cur is not None:
                if cur.rel_book in visited_set:
                    issues.append(
                        Issue(
                            13,
                            "Invalid Navigation Links",
                            "error",
                            cur.rel_root,
                            1,
                            f"Cycle detected in Prev/Next chain at {cur.rel_book}",
                        )
                    )
                    break
                visited_set.add(cur.rel_book)
                visited_order.append(cur.rel_book)
                nxt = resolve_fm_nav(cur, (cur.frontmatter or {}).get("next"))
                if nxt is None or nxt.rel_book not in chain_set:
                    break
                cur = nxt

            unvisited = [n.rel_book for n in expected_seq if n.rel_book not in visited_set]
            if unvisited:
                issues.append(
                    Issue(
                        13,
                        "Invalid Navigation Links",
                        "error",
                        expected_seq[0].rel_root,
                        1,
                        f"Prev/Next chain from Ch 01 index missed {len(unvisited)} note(s): {', '.join(unvisited[:10])}",
                    )
                )
            elif visited_order != [n.rel_book for n in expected_seq]:
                # Find first mismatch
                for idx_seq, (got_p, exp_n) in enumerate(zip(visited_order, expected_seq)):
                    if got_p != exp_n.rel_book:
                        issues.append(
                            Issue(
                                13,
                                "Invalid Navigation Links",
                                "error",
                                exp_n.rel_root,
                                1,
                                f"Prev/Next chain order mismatch at step {idx_seq + 1}: expected {exp_n.rel_book}, walked {got_p}",
                            )
                        )
                        break

    # --- Check 14b: Chapter & Total Prose Word Counts ---
    chapter_word_counts: Dict[str, int] = {}
    for cnum in range(1, 21):
        cnotes = chapter_notes_by_num.get(cnum, [])
        words = sum(n.prose_words for n in cnotes)
        sec_label = f"Chapter {cnum:02d}"
        chapter_word_counts[sec_label] = words
        if words < 2500:
            issues.append(
                Issue(
                    14,
                    "Incomplete Chapters & Placeholder Content",
                    "error",
                    cnotes[0].section if cnotes else f"{cnum:02d}",
                    None,
                    f"{sec_label} has {words} prose words (< 2,500 required)",
                )
            )

    total_prose_words = 0
    section_word_counts: Dict[str, int] = {}
    for note in notes:
        cm = re.match(r"^(\d{2}) - ", note.section)
        if cm:
            snum = int(cm.group(1))
            if (0 <= snum <= 20) or (30 <= snum <= 36) or snum in (41, 43):
                total_prose_words += note.prose_words
                section_word_counts[note.section] = (
                    section_word_counts.get(note.section, 0) + note.prose_words
                )

    if total_prose_words < 80000:
        issues.append(
            Issue(
                14,
                "Incomplete Chapters & Placeholder Content",
                "error",
                "book/",
                None,
                f"Total book prose across 00-20, 30-36, 41, 43 is {total_prose_words} words (< 80,000 target)",
            )
        )
    check_map[14].details["total_prose_words"] = total_prose_words
    check_map[14].details["target_prose_words"] = 80000
    check_map[14].details["chapter_word_counts"] = chapter_word_counts
    check_map[14].details["section_word_counts"] = section_word_counts

    # --- Check 15: Missing Source Provenance ---
    prov_json_path = ref_dir / "PROVENANCE.json"
    src_manifest_path = book_dir / "99 - Project Administration" / "SOURCE-MANIFEST.md"
    asset_manifest_path = book_dir / "99 - Project Administration" / "ASSET-MANIFEST.md"

    imported_items: List[Tuple[Path, str]] = []  # (path, collection_fallback_name)
    if ref_dir.is_dir():
        agc_p = ref_dir / "source" / "agc"
        if agc_p.is_dir():
            for child in sorted(agc_p.iterdir()):
                if child.is_dir() and not child.name.startswith("."):
                    imported_items.append((child, child.name))
        ags_p = ref_dir / "source" / "ags"
        if ags_p.is_dir() and any(not c.name.startswith(".") for c in ags_p.iterdir()):
            imported_items.append((ags_p, "ags"))
        vagc_p = ref_dir / "source" / "virtualagc"
        if vagc_p.is_dir() and any(not c.name.startswith(".") for c in vagc_p.iterdir()):
            imported_items.append((vagc_p, "virtualagc"))
        docs_p = ref_dir / "documents"
        if docs_p.is_dir():
            for child in sorted(docs_p.iterdir()):
                if not child.name.startswith("."):
                    imported_items.append((child, "documents"))

    if not prov_json_path.is_file():
        issues.append(
            Issue(
                15,
                "Missing Source Provenance",
                "error",
                "reference/PROVENANCE.json",
                None,
                "Missing reference/PROVENANCE.json",
            )
        )
    else:
        try:
            prov_data = json.loads(prov_json_path.read_text(encoding="utf-8"))
            prov_text = json.dumps(prov_data)
            for imp, fallback_name in imported_items:
                rel_imp = imp.relative_to(ref_dir).as_posix()
                if (
                    imp.name not in prov_text
                    and rel_imp not in prov_text
                    and fallback_name not in prov_text
                ):
                    issues.append(
                        Issue(
                            15,
                            "Missing Source Provenance",
                            "error",
                            "reference/PROVENANCE.json",
                            None,
                            f"Imported reference entry {rel_imp!r} not covered in PROVENANCE.json",
                        )
                    )
        except json.JSONDecodeError as exc:
            issues.append(
                Issue(
                    15,
                    "Missing Source Provenance",
                    "error",
                    "reference/PROVENANCE.json",
                    None,
                    f"Invalid JSON in PROVENANCE.json: {exc}",
                )
            )

    if not src_manifest_path.is_file():
        issues.append(
            Issue(
                15,
                "Missing Source Provenance",
                "error",
                "book/99 - Project Administration/SOURCE-MANIFEST.md",
                None,
                "Missing SOURCE-MANIFEST.md",
            )
        )
    else:
        src_manifest_text = src_manifest_path.read_text(encoding="utf-8", errors="replace")
        for imp, fallback_name in imported_items:
            rel_imp = imp.relative_to(ref_dir).as_posix()
            if (
                imp.name not in src_manifest_text
                and rel_imp not in src_manifest_text
                and fallback_name not in src_manifest_text
            ):
                issues.append(
                    Issue(
                        15,
                        "Missing Source Provenance",
                        "error",
                        "book/99 - Project Administration/SOURCE-MANIFEST.md",
                        None,
                        f"Imported reference entry {rel_imp!r} not documented in SOURCE-MANIFEST.md",
                    )
                )

    if not asset_manifest_path.is_file():
        issues.append(
            Issue(
                15,
                "Missing Source Provenance",
                "error",
                "book/99 - Project Administration/ASSET-MANIFEST.md",
                None,
                "Missing ASSET-MANIFEST.md",
            )
        )
    else:
        asset_manifest_text = asset_manifest_path.read_text(encoding="utf-8", errors="replace")
        for af in asset_files:
            rel_af = af.relative_to(book_dir).as_posix()
            if af.name not in asset_manifest_text and rel_af not in asset_manifest_text:
                issues.append(
                    Issue(
                        15,
                        "Missing Source Provenance",
                        "error",
                        "book/99 - Project Administration/ASSET-MANIFEST.md",
                        None,
                        f"Asset {rel_af!r} not documented in ASSET-MANIFEST.md",
                    )
                )

    # --- Check 16: Source Code Checksum Verification ---
    checksum_path = ref_dir / "CHECKSUMS.sha256"
    if not ref_dir.is_dir():
        issues.append(
            Issue(
                16,
                "Source Code Checksum Verification",
                "error",
                "reference",
                None,
                "reference/ directory does not exist",
            )
        )
    elif not checksum_path.is_file():
        issues.append(
            Issue(
                16,
                "Source Code Checksum Verification",
                "error",
                "reference/CHECKSUMS.sha256",
                None,
                "Missing reference/CHECKSUMS.sha256",
            )
        )
    else:
        checksum_entries: Dict[str, str] = {}
        for idx, line in enumerate(checksum_path.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
            if not line.strip():
                continue
            m_cs = re.match(r"^([0-9a-fA-F]{64})\s+[* ]?(.+)$", line)
            if not m_cs:
                issues.append(
                    Issue(
                        16,
                        "Source Code Checksum Verification",
                        "error",
                        "reference/CHECKSUMS.sha256",
                        idx,
                        f"Malformed checksum line: {line!r}",
                    )
                )
                continue
            expected_hex = m_cs.group(1).lower()
            rel_item = m_cs.group(2).strip()
            if rel_item.startswith("./"):
                rel_item = rel_item[2:]
            checksum_entries[rel_item] = expected_hex
            target_file = ref_dir / rel_item
            if not target_file.is_file():
                issues.append(
                    Issue(
                        16,
                        "Source Code Checksum Verification",
                        "error",
                        f"reference/{rel_item}",
                        idx,
                        f"Checksummed file missing on disk: {rel_item}",
                    )
                )
            else:
                actual_hex = sha256_file(target_file)
                if actual_hex != expected_hex:
                    issues.append(
                        Issue(
                            16,
                            "Source Code Checksum Verification",
                            "error",
                            f"reference/{rel_item}",
                            idx,
                            f"SHA-256 mismatch for {rel_item}: expected {expected_hex}, got {actual_hex}",
                        )
                    )

        # Verify all files under reference/ except CHECKSUMS.sha256 are covered
        disk_ref_files = sorted(
            p.relative_to(ref_dir).as_posix()
            for p in ref_dir.rglob("*")
            if p.is_file() and p.name != "CHECKSUMS.sha256" and p.name != ".DS_Store"
        )
        for disk_rel in disk_ref_files:
            if disk_rel not in checksum_entries:
                issues.append(
                    Issue(
                        16,
                        "Source Code Checksum Verification",
                        "error",
                        f"reference/{disk_rel}",
                        None,
                        f"File under reference/ missing from CHECKSUMS.sha256: {disk_rel}",
                    )
                )
        check_map[16].details["checksum_entries"] = len(checksum_entries)
        check_map[16].details["disk_files"] = len(disk_ref_files)

    # Optional External Link Check
    external_summary: Optional[Dict[str, Any]] = None
    if check_external_links:
        external_summary = check_external_urls(external_urls)
        for fail in external_summary["permanent_failures"]:
            issues.append(
                Issue(
                    5,
                    "Broken Relative Links",
                    "error",
                    "external-url",
                    None,
                    f"Permanent HTTP failure ({fail['status']}): {fail['url']}",
                )
            )
        for warn in external_summary["transient_failures"]:
            issues.append(
                Issue(
                    5,
                    "Broken Relative Links",
                    "warning",
                    "external-url",
                    None,
                    f"Transient external link issue ({warn['error']}): {warn['url']}",
                )
            )

    # Tally errors/warnings per check
    for iss in issues:
        res = check_map[iss.check_id]
        if iss.severity == "error":
            res.errors += 1
            res.status = "FAIL"
        else:
            res.warnings += 1
            if res.status == "PASS":
                res.status = "WARN"

    total_errors = sum(1 for i in issues if i.severity == "error")
    total_warnings = sum(1 for i in issues if i.severity == "warning")

    return {
        "root": str(root),
        "passed": total_errors == 0,
        "total_errors": total_errors,
        "total_warnings": total_warnings,
        "notes_scanned": len(notes),
        "assets_scanned": len(asset_files),
        "checks": [check_map[k].to_dict() for k in sorted(check_map)],
        "external_links": external_summary,
        "issues": [i.to_dict() for i in issues],
    }


def format_markdown_report(result: Dict[str, Any]) -> str:
    lines: List[str] = []
    status_word = "PASS" if result["passed"] else "FAIL"
    lines.append("# Vault Validation Report")
    lines.append("")
    lines.append(f"- **Workspace Root**: `{result['root']}`")
    lines.append(f"- **Overall Status**: **{status_word}**")
    lines.append(f"- **Notes Scanned**: {result['notes_scanned']}")
    lines.append(f"- **Assets Scanned**: {result['assets_scanned']}")
    lines.append(f"- **Total Errors**: {result['total_errors']}")
    lines.append(f"- **Total Warnings**: {result['total_warnings']}")
    lines.append("")
    lines.append("## Check Summary")
    lines.append("")
    lines.append("| # | Check | Status | Errors | Warnings |")
    lines.append("| :--- | :--- | :--- | ---: | ---: |")
    for chk in result["checks"]:
        lines.append(
            f"| {chk['check_id']} | {chk['name']} | {chk['status']} | {chk['errors']} | {chk['warnings']} |"
        )
    lines.append("")

    chk14 = next((c for c in result["checks"] if c["check_id"] == 14), None)
    if chk14 and "total_prose_words" in chk14["details"]:
        lines.append("## Prose Word Count Summary")
        lines.append("")
        lines.append(
            f"- **Total Book Prose (`00`-`20`, `30`-`36`, `41`, `43`)**: {chk14['details']['total_prose_words']:,} / {chk14['details']['target_prose_words']:,} words"
        )
        ch_counts = chk14["details"].get("chapter_word_counts", {})
        if ch_counts:
            lines.append("")
            lines.append("| Chapter | Prose Words | Target (>= 2,500) |")
            lines.append("| :--- | ---: | :--- |")
            for ch, wc in ch_counts.items():
                mark = "PASS" if wc >= 2500 else "BELOW TARGET"
                lines.append(f"| {ch} | {wc:,} | {mark} |")
        lines.append("")

    chk8 = next((c for c in result["checks"] if c["check_id"] == 8), None)
    if chk8 and chk8["details"]:
        lines.append("## Mermaid Validation")
        lines.append("")
        lines.append(
            f"- **Diagrams Checked**: {chk8['details'].get('mermaid_blocks_checked', 0)}"
        )
        lines.append(f"- **mmdc Status**: {chk8['details'].get('mmdc', 'N/A')}")
        lines.append("")

    if result["external_links"] is not None:
        ext = result["external_links"]
        lines.append("## External Link Check")
        lines.append("")
        lines.append(f"- **Checked**: {ext['checked']} | **OK**: {ext['ok']} | **Permanent Failures (404/410)**: {len(ext['permanent_failures'])} | **Transient Issues**: {len(ext['transient_failures'])}")
        lines.append("")

    if result["issues"]:
        lines.append("## Issues")
        lines.append("")
        for iss in result["issues"][:250]:
            loc = f"{iss['path']}:{iss['line']}" if iss["line"] else iss["path"]
            lines.append(
                f"- **[{iss['severity'].upper()}][Check {iss['check_id']}]** `{loc}` — {iss['message']}"
            )
        if len(result["issues"]) > 250:
            lines.append(f"- ... and {len(result['issues']) - 250} more issues (use `--json` for full list).")
        lines.append("")

    return "\n".join(lines)


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate The Architecture of Apollo Obsidian vault."
    )
    default_root = Path(__file__).resolve().parent.parent
    parser.add_argument(
        "--root",
        type=Path,
        default=default_root,
        help="Repository root path (default: parent of tools/)",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Emit JSON report to stdout",
    )
    parser.add_argument(
        "--report",
        type=Path,
        default=None,
        help="Optional path to write Markdown report",
    )
    parser.add_argument(
        "--check-external-links",
        action="store_true",
        help="Check HTTP(S) external links (separates 404/410 from transient errors)",
    )
    args = parser.parse_args(argv)

    result = validate_vault(
        args.root,
        check_external_links=args.check_external_links,
    )
    md_report = format_markdown_report(result)

    if args.report is not None:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(md_report, encoding="utf-8")

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(md_report)

    return 0 if result["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
