import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { request as httpRequest } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  BOOK_TOPICS,
  getBookTopic,
  renderBookMarkdown
} from "../src/references/bookLinks.ts";
import { MISSION_SCENARIOS } from "../src/scenarios/catalog.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "../..");

function rawHttpGet(
  host: string,
  port: number,
  path: string
): Promise<{ statusCode: number; body: string }> {
  return new Promise((resolvePromise, rejectPromise) => {
    const req = httpRequest({ host, port, path, method: "GET" }, (res) => {
      res.setEncoding("utf8");
      let body = "";
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        resolvePromise({ statusCode: res.statusCode ?? 0, body });
      });
    });
    req.on("error", rejectPromise);
    req.end();
  });
}

describe("Book Reference Links & Markdown Rendering", () => {
  it("resolves every BookTopic bookPath in BOOK_TOPICS to an existing .md file inside book/", () => {
    assert.ok(BOOK_TOPICS.length >= 20);
    for (const topic of BOOK_TOPICS) {
      assert.ok(topic.bookPath.startsWith("book/"), `Expected book/ prefix for ${topic.id}`);
      assert.ok(topic.bookPath.endsWith(".md"), `Expected .md extension for ${topic.id}`);
      const absPath = resolve(repoRoot, topic.bookPath);
      assert.equal(existsSync(absPath), true, `Missing vault file for topic ${topic.id}: ${topic.bookPath}`);
    }
  });

  it("verifies every bookTopicId referenced in catalog.ts and simulation.ts exists in BOOK_TOPICS", () => {
    for (const scenario of MISSION_SCENARIOS) {
      for (const topicId of scenario.recommendedBookTopics) {
        assert.ok(
          getBookTopic(topicId) !== undefined,
          `Scenario ${scenario.id} references unknown recommendedBookTopic "${topicId}"`
        );
      }
      for (const evt of scenario.scriptedEvents) {
        if (evt.bookTopicId !== undefined) {
          assert.ok(
            getBookTopic(evt.bookTopicId) !== undefined,
            `Scenario ${scenario.id} event ${evt.id} references unknown bookTopicId "${evt.bookTopicId}"`
          );
        }
      }
    }

    const simSource = readFileSync(resolve(repoRoot, "sim/src/physics/simulation.ts"), "utf8");
    const calloutTopicMatches = simSource.matchAll(/emitCallout\([^)]*,\s*"([a-z0-9-]+)"\s*\)/g);
    let foundCount = 0;
    for (const m of calloutTopicMatches) {
      foundCount += 1;
      const topicId = m[1];
      assert.ok(
        getBookTopic(topicId) !== undefined,
        `simulation.ts emitCallout references unknown bookTopicId "${topicId}"`
      );
    }
    assert.ok(foundCount >= 5, `Expected at least 5 emitCallout topic references in simulation.ts, got ${foundCount}`);
  });

  it("strips YAML frontmatter, escapes <script> and javascript: XSS, and converts [[Wikilinks]] cleanly", () => {
    const stemIndex: Record<string, string> = {
      "P64 Approach Phase and Landing Point Designator":
        "book/14 - Landing on the Moon/P64 Approach Phase and Landing Point Designator.md",
      "Landing Point Designator": "book/35 - Glossary/Landing Point Designator.md"
    };

    const rawMd = [
      "---",
      "title: Test Note",
      "status: verified",
      "tags:",
      "  - alarm-1202",
      "---",
      "",
      "# Heading One",
      "",
      "Unsafe <script>alert(1)</script> and [click](javascript:alert(2)).",
      "",
      "See [[P64 Approach Phase and Landing Point Designator]] and [[Landing Point Designator|LPD Reticle]]."
    ].join("\n");

    const html = renderBookMarkdown(
      rawMd,
      stemIndex,
      "book/14 - Landing on the Moon/Chapter 14 - Landing on the Moon.md"
    );

    assert.equal(html.includes("status: verified"), false, "YAML frontmatter must be stripped");
    assert.equal(html.includes("<script>"), false, "Raw <script> tags must be escaped");
    assert.equal(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), true);
    assert.equal(html.toLowerCase().includes("javascript:"), false, "javascript: URIs must be sanitized");
    assert.equal(
      html.includes(
        'data-book-path="book/14 - Landing on the Moon/P64 Approach Phase and Landing Point Designator.md">P64 Approach Phase and Landing Point Designator</a>'
      ),
      true
    );
    assert.equal(
      html.includes('data-book-path="book/35 - Glossary/Landing Point Designator.md">LPD Reticle</a>'),
      true
    );
  });
});

describe("Simulator Static Server (serve.mjs)", () => {
  it("serves /sim/, /book/*.md, /api/book-index (397 stems), and rejects .. and %2f.. traversal with 403", async () => {
    const serveModUrl = new URL("../serve.mjs", import.meta.url).href;
    const { startServer } = (await import(serveModUrl)) as {
      startServer: (options?: { port?: number }) => Promise<{
        server: { close: (cb?: () => void) => void };
        host: string;
        port: number;
        url: string;
      }>;
    };
    const running = await startServer({ port: 0 });
    try {
      const { host, port } = running;

      const simResp = await rawHttpGet(host, port, "/sim/");
      assert.equal(simResp.statusCode, 200);
      assert.equal(simResp.body.includes("LM-5 EAGLE"), true);

      const indexResp = await rawHttpGet(host, port, "/api/book-index");
      assert.equal(indexResp.statusCode, 200);
      const bookIndex = JSON.parse(indexResp.body) as Record<string, string>;
      const stemCount = Object.keys(bookIndex).length;
      assert.equal(stemCount, 397, `Expected 397 book stems in /api/book-index, got ${stemCount}`);

      const sampleBookPath = "/" + BOOK_TOPICS[0].bookPath.split("/").map(encodeURIComponent).join("/");
      const bookResp = await rawHttpGet(host, port, sampleBookPath);
      assert.equal(bookResp.statusCode, 200);
      assert.equal(bookResp.body.length > 100, true);

      // Traversal vectors must return 403
      for (const badPath of [
        "/sim/../package.json",
        "/sim/%2f../package.json",
        "/book/../../etc/passwd",
        "/sim/%2e%2e/AGENTS.md"
      ]) {
        const badResp = await rawHttpGet(host, port, badPath);
        assert.equal(badResp.statusCode, 403, `Expected 403 for traversal path ${badPath}, got ${badResp.statusCode}`);
      }
    } finally {
      await new Promise<void>((resolveClose) => running.server.close(() => resolveClose()));
    }
  });
});
