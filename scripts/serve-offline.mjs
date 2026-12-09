import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDirectory, "..", "out");
const port = Number(process.env.PORT || 3456);
const host = process.env.HOST || "127.0.0.1";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".map": "application/json; charset=utf-8",
};

function send(response, status, body, contentType = "text/plain; charset=utf-8") {
  response.writeHead(status, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(body);
}

function resolveRequestPath(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }

  if (decoded.includes("\0")) return null;

  const resolved = path.resolve(root, `.${decoded}`);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    return null;
  }
  return resolved;
}

function findFile(candidate) {
  const attempts = [
    candidate,
    path.join(candidate, "index.html"),
    `${candidate}.html`,
  ];

  for (const attempt of attempts) {
    try {
      const stats = fs.statSync(attempt);
      if (stats.isFile()) return attempt;
      if (stats.isDirectory()) {
        const index = path.join(attempt, "index.html");
        if (fs.existsSync(index) && fs.statSync(index).isFile()) return index;
      }
    } catch {
      // Try the next candidate.
    }
  }

  return null;
}

const server = http.createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    send(response, 405, "Method not allowed");
    return;
  }

  const urlPath = (request.url || "/").split("?")[0].split("#")[0] || "/";
  const requested = resolveRequestPath(urlPath);

  if (!requested) {
    send(response, 403, "Forbidden");
    return;
  }

  const filePath = findFile(requested);

  if (!filePath) {
    const notFound = path.join(root, "404.html");
    if (fs.existsSync(notFound)) {
      const body = fs.readFileSync(notFound);
      response.writeHead(404, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      });
      if (request.method === "HEAD") response.end();
      else response.end(body);
      return;
    }
    send(response, 404, "404 — Not found");
    return;
  }

  const extension = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[extension] || "application/octet-stream";

  response.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!response.headersSent) {
      send(response, 500, "Unable to read file");
    } else {
      response.destroy();
    }
  });
  stream.pipe(response);
});

if (!fs.existsSync(path.join(root, "index.html"))) {
  console.error("");
  console.error("No static build found in /out.");
  console.error("Run  npm run build  first, or double-click start-offline.bat again.");
  console.error("");
  process.exit(1);
}

server.listen(port, host, () => {
  console.log("");
  console.log("  AHMAD SAEED — offline preview");
  console.log(`  http://localhost:${port}`);
  console.log("");
  console.log("  Press Ctrl+C to stop the server.");
  console.log("");
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Close the other preview window and try again.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});
