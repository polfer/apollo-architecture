import { createServer } from "node:http";
import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const realRepoRoot = realpathSync(repoRoot);
const bookRoot = resolve(repoRoot, "book");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8"
};

export function buildBookIndex(dir = bookRoot) {
  const index = {};
  const walk = (currentDir) => {
    let entries;
    try {
      entries = readdirSync(currentDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".")) {
        continue;
      }
      const fullPath = resolve(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        const stem = entry.name.slice(0, -3);
        const relPosix = relative(repoRoot, fullPath).split(sep).join("/");
        index[stem] = relPosix;
      }
    }
  };
  walk(dir);
  return index;
}

function sendError(res, statusCode, message) {
  res.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(message);
}

function isPathWithinRoot(candidatePath) {
  const rel = relative(repoRoot, candidatePath);
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
}

function resolveRealPathWithinRepo(candidatePath) {
  const realCandidate = realpathSync(candidatePath);
  const rel = relative(realRepoRoot, realCandidate);
  if (rel !== "" && (rel.startsWith("..") || isAbsolute(rel))) {
    return null;
  }
  return realCandidate;
}

function safeResolveRequestPath(rawPathname) {
  if (rawPathname.includes("\0")) {
    return { status: 403, error: "Forbidden" };
  }

  let decoded;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    return { status: 400, error: "Bad Request" };
  }

  if (decoded.includes("\0") || decoded.includes("\\")) {
    return { status: 403, error: "Forbidden" };
  }

  // Strictly reject any explicit '..' traversal segment before or after decoding
  const rawSegments = rawPathname.split("/");
  const decodedSegments = decoded.split("/");
  if (rawSegments.includes("..") || decodedSegments.includes("..")) {
    return { status: 403, error: "Forbidden: path traversal rejected" };
  }

  let relPath = decoded;
  if (relPath === "/" || relPath === "/sim" || relPath === "/sim/") {
    relPath = "/sim/index.html";
  }

  const trimmed = relPath.replace(/^\/+/, "");
  const resolved = resolve(repoRoot, trimmed);
  const relCheck = relative(repoRoot, resolved);
  if (relCheck.startsWith("..") || relCheck === ".." || !isPathWithinRoot(resolved)) {
    return { status: 403, error: "Forbidden: path outside repository root" };
  }

  return { status: 200, filePath: resolved };
}

export function createSimulatorServer() {
  const bookIndex = buildBookIndex();
  const bookIndexJson = JSON.stringify(bookIndex);

  return createServer((req, res) => {
    const method = req.method ?? "GET";
    if (method !== "GET" && method !== "HEAD") {
      sendError(res, 405, "Method Not Allowed");
      return;
    }

    const rawUrl = req.url ?? "/";
    const rawPathname = rawUrl.split(/[?#]/, 1)[0];
    let decodedRawPathname;
    try {
      decodedRawPathname = decodeURIComponent(rawPathname);
    } catch {
      sendError(res, 400, "Bad Request");
      return;
    }

    if (
      rawPathname.includes("\0") ||
      decodedRawPathname.includes("\0") ||
      decodedRawPathname.includes("\\") ||
      rawPathname.split("/").includes("..") ||
      decodedRawPathname.split("/").includes("..")
    ) {
      sendError(res, 403, "Forbidden: path traversal rejected");
      return;
    }

    let urlObj;
    try {
      urlObj = new URL(rawUrl, "http://127.0.0.1");
    } catch {
      sendError(res, 400, "Bad Request");
      return;
    }

    if (urlObj.pathname === "/api/book-index") {
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      });
      res.end(method === "HEAD" ? undefined : bookIndexJson);
      return;
    }

    const resolved = safeResolveRequestPath(urlObj.pathname);
    if (resolved.status !== 200) {
      sendError(res, resolved.status, resolved.error);
      return;
    }

    let targetPath = resolved.filePath;
    let stats;
    try {
      stats = statSync(targetPath);
    } catch {
      sendError(res, 404, "Not Found");
      return;
    }

    let realTargetPath;
    try {
      realTargetPath = resolveRealPathWithinRepo(targetPath);
    } catch {
      sendError(res, 404, "Not Found");
      return;
    }
    if (!realTargetPath) {
      sendError(res, 403, "Forbidden: symlink escapes repository root");
      return;
    }

    if (stats.isDirectory()) {
      const indexCandidate = resolve(targetPath, "index.html");
      try {
        const idxStats = statSync(indexCandidate);
        if (idxStats.isFile()) {
          const realIdxPath = resolveRealPathWithinRepo(indexCandidate);
          if (!realIdxPath) {
            sendError(res, 403, "Forbidden: symlink escapes repository root");
            return;
          }
          targetPath = indexCandidate;
          realTargetPath = realIdxPath;
          stats = idxStats;
        } else {
          sendError(res, 403, "Directory listing disabled");
          return;
        }
      } catch {
        sendError(res, 403, "Directory listing disabled");
        return;
      }
    }

    if (!stats.isFile()) {
      sendError(res, 404, "Not Found");
      return;
    }

    const ext = extname(realTargetPath).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? "application/octet-stream";

    try {
      const body = readFileSync(realTargetPath);
      res.writeHead(200, {
        "Content-Type": contentType,
        "Content-Length": body.byteLength,
        "Cache-Control": "no-store"
      });
      res.end(method === "HEAD" ? undefined : body);
    } catch {
      sendError(res, 500, "Internal Server Error");
    }
  });
}

export function startServer(options = {}) {
  const host = "127.0.0.1";
  const envPort = process.env.PORT !== undefined ? Number(process.env.PORT) : 4173;
  const port = options.port !== undefined ? options.port : Number.isFinite(envPort) ? envPort : 4173;
  const server = createSimulatorServer();

  return new Promise((resolvePromise, rejectPromise) => {
    server.once("error", rejectPromise);
    server.listen(port, host, () => {
      server.removeListener("error", rejectPromise);
      const addr = server.address();
      const boundPort = typeof addr === "object" && addr ? addr.port : port;
      resolvePromise({ server, host, port: boundPort, url: `http://${host}:${boundPort}/sim/` });
    });
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { server, url } = await startServer();
  console.log(`Apollo LM Simulator server listening at ${url}`);
  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
