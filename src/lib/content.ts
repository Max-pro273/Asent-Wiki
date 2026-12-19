import path from "node:path";
import { createLoader } from "@posticum/markup/node";
import { BASE } from "./base";

export type { Block, ImageItem, Post, Product, Repo, Status } from "@posticum/markup";

/** Папка вмісту. CONTENT_DIR дозволяє зібрати сайт з іншої папки, наприклад для перевірки. */
export const CONTENT_DIR = path.resolve(process.env.CONTENT_DIR ?? "content");

const loader = createLoader({
  root: CONTENT_DIR,
  publicDir: path.join(process.cwd(), "public"),
  base: BASE,
  dev: process.env.NODE_ENV === "development",
});

export const { getRepos, findProduct, getRelated, imageAt, getAvatar, getPage, fileOf } = loader;

/**
 * Перша вкладка головної з content/index.md. Поля шапки: title (заголовок), tab (назва на шкалі,
 * типово title), slug (адреса після #, типово «intro»). Немає файлу: вкладки немає.
 */
export function getIntro() {
  const page = getPage("index");
  if (!page) return null;
  const d = page.data;
  const title = page.post.title === "index" ? "" : page.post.title;
  return {
    slug: String(d.slug ?? "intro"),
    tab: String(d.tab ?? (title || "Огляд")),
    title,
    blocks: page.post.blocks,
  };
}
