// Перевірка зібраного сайту так, як його віддасть GitHub Pages: npm run preview після npm run build.
// Префікс береться з NEXT_PUBLIC_BASE_PATH, той самий, з яким збирали.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out", import.meta.url));
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const port = Number(process.env.PORT ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".avif": "image/avif", ".gif": "image/gif", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".mp4": "video/mp4",
  ".webm": "video/webm", ".mov": "video/quicktime", ".woff2": "font/woff2",
};

http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (base && !url.startsWith(base + "/")) {
      res.writeHead(302, { location: base + "/" }).end();
      return;
    }
    let file = path.join(root, url.slice(base.length));
    if (!file.startsWith(root)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      // Як GitHub Pages: папка без кінцевої «/» переадресовується.
      if (!url.endsWith("/")) return res.writeHead(301, { location: url + "/" }).end();
      file = path.join(file, "index.html");
    }
    const found = fs.existsSync(file);
    if (!found) file = path.join(root, "404.html");
    // Без розширення GitHub Pages віддає application/octet-stream.
    res.writeHead(found ? 200 : 404, { "content-type": types[path.extname(file).toLowerCase()] ?? "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`http://localhost:${port}${base}/`));
