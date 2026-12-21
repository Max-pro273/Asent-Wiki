import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

/**
 * Статичний сайт для GitHub Pages: next build складає готові файли в out/.
 * NEXT_PUBLIC_BASE_PATH: префікс адрес, коли сайт живе на username.github.io/<репозиторій>.
 * У GitHub Actions його ставить actions/configure-pages; для власного домену він порожній.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** У монорепозиторії Posticum пакет розмітки лежить поруч: Turbopack має бачити корінь. Окремо від нього не потрібно. */
const mono = path.resolve(import.meta.dirname, "../..");
const inMonorepo = fs.existsSync(path.join(mono, "packages/markup/package.json"));

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // Кожна сторінка стає папкою з index.html: GitHub Pages не плутає /repo/product із папкою постів.
  trailingSlash: true,
  // Сервера немає, тому фото віддаються як є.
  images: { unoptimized: true },
  // Пакет розмітки постачається вихідним TypeScript.
  transpilePackages: ["@posticum/markup"],
  ...(inMonorepo && { turbopack: { root: mono } }),
};

export default nextConfig;
