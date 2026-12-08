import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build as esbuild } from "esbuild";

const __dirname = dirname(fileURLToPath(import.meta.url));
const simDir = resolve(__dirname, "..");
const repoRoot = resolve(simDir, "..");
const bookRoot = resolve(repoRoot, "book");
const defaultEntry = resolve(simDir, "src", "main.ts");
const defaultOut = resolve(simDir, "dist", "main.js");
const defaultBookIndexOut = resolve(simDir, "dist", "book-index.json");

export function writeStaticBookIndex(outPath = defaultBookIndexOut) {
  const index = {};
  const walk = (currentDir) => {
    let entries;
    try {
      entries = readdirSync(currentDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const fullPath = resolve(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        const stem = entry.name.slice(0, -3);
        index[stem] = relative(repoRoot, fullPath).split(sep).join("/");
      }
    }
  };
  walk(bookRoot);
  const sorted = Object.fromEntries(Object.entries(index).sort(([a], [b]) => a.localeCompare(b)));
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(sorted, null, 2) + "\n", "utf-8");
  return Object.keys(sorted).length;
}

export async function buildSimulator(options = {}) {
  const entry = options.entry ?? defaultEntry;
  const outfile = options.outfile ?? defaultOut;

  if (!existsSync(entry)) {
    throw new Error(`Build entry not found: ${entry}`);
  }

  mkdirSync(dirname(outfile), { recursive: true });

  const result = await esbuild({
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: "esm",
    platform: "browser",
    target: ["es2022"],
    external: ["three"],
    sourcemap: true,
    logLevel: "info"
  });

  if (options.writeBookIndex !== false) {
    const count = writeStaticBookIndex(options.bookIndexOut ?? defaultBookIndexOut);
    console.log(`  dist/book-index.json  (${count} notes indexed)`);
  }

  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!existsSync(defaultEntry)) {
    console.log("sim/src/main.ts not present yet; skipping bundle step cleanly.");
    process.exit(0);
  }
  await buildSimulator();
}
