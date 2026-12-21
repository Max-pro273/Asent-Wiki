// Копіює фото й відео з content/ (або CONTENT_DIR) у public/media перед збіркою.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.env.CONTENT_DIR ?? "content");
const to = path.join("public", "media");
fs.rmSync(to, { recursive: true, force: true });
if (fs.existsSync(root))
  fs.cpSync(root, to, {
    recursive: true,
    filter: (src) => fs.statSync(src).isDirectory() || /\.(png|jpe?g|webp|avif|gif|svg|mp4|webm|mov)$/i.test(src),
  });
