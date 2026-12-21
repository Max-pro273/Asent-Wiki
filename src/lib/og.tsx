import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { fileOf, type Block, type Post, type Product } from "./content";
import { relief } from "./relief";
import { plain } from "@posticum/markup/rich";

/**
 * Картинки для прев'ю посилань (Telegram, Discord тощо). Малюються під час збірки, тому месенджери отримують готовий PNG.
 * Розмітка тут не HTML сторінки: Satori розуміє лише flex, тож кожен блок із кількома дітьми має display: flex.
 */

export const size = { width: 1200, height: 630 };

/** Кольори темної картки сайту. Прев'ю не знає теми читача, тому завжди темне. */
export const C = { bg: "#141515", deep: "#0b0c0c", ink: "#ecedec", mute: "#9a9f9d", soft: "#c3c7c5", line: "#313434", mark: "#ff7350" };

const STATUS = { paused: "#a3a8a6", active: "#3ecf72", done: "#4c9dff", cancelled: "#ff4d4d" } as const;

/* ---------- шрифт ---------- */

// Satori не читає woff2 від next/font, тому той самий Golos Text беремо як TTF. Один запит на збірку.
let fonts: Promise<{ name: string; data: ArrayBuffer; weight: 400 | 600 }[]> | undefined;

async function golos() {
  const css = await (await fetch("https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;600")).text();
  const urls = [...css.matchAll(/font-weight: (\d+);\s*src: url\((.+?)\) format\('truetype'\)/g)];
  if (urls.length === 0) throw new Error("Google Fonts не віддав TTF для Golos Text");
  return Promise.all(
    urls.map(async ([, weight, url]) => ({ name: "Golos", weight: Number(weight) as 400 | 600, data: await (await fetch(url)).arrayBuffer() })),
  );
}

const loadFonts = () =>
  (fonts ??= golos().catch((e) => {
    // Без мережі картинка все одно збереться, лише стандартним шрифтом.
    console.warn(`Прев'ю посилань: шрифт не завантажився (${(e as Error).message})`);
    fonts = undefined;
    return [];
  }));

export async function render(node: React.ReactElement) {
  return new ImageResponse(node, { ...size, fonts: await loadFonts() });
}

/* ---------- фото ---------- */

const MIME: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".svg": "image/svg+xml" };

/** Адресу фото з сайту перетворює на data URI з диска: під час збірки сервера ще немає. webp/avif Satori не читає. */
export function imageData(src?: string): string | undefined {
  if (!src) return undefined;
  if (/^https?:/.test(src)) return src;
  const file = fileOf(src);
  const mime = MIME[path.extname(file).toLowerCase()];
  if (!mime || !fs.existsSync(file)) return undefined;
  return `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
}

/** Фото з блоку: перше фото, кадр YouTube. Схеми вузлів і відеофайли не мають кадру. */
export function blockImage(block?: Block): string | undefined {
  if (!block) return undefined;
  if (block.type === "images" || block.type === "carousel") return imageData(block.items[0]?.src);
  if (block.type === "video" && block.provider === "youtube") return `https://i.ytimg.com/vi/${block.id}/hqdefault.jpg`;
  if (block.type === "embed") return firstImage(block.blocks);
  return undefined;
}

export const firstImage = (blocks: Block[]): string | undefined => blocks.map(blockImage).find(Boolean);

/** Перший абзац тексту без розмітки. */
export function excerpt(blocks: Block[], max = 180) {
  const html = blocks.find((b) => b.type === "text")?.html ?? "";
  const text = html
    .replace(/<\/(p|li|h\d)>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  return cut(text, max);
}

export const cut = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/[\s,.;:–—-]+\S*$/, "")}…`);

export function plural(n: number) {
  const form = new Intl.PluralRules("uk").select(n);
  return `${n} ${form === "one" ? "пост" : form === "few" ? "пости" : "постів"}`;
}

/* ---------- частини ---------- */

const RELIEF = relief();

// Satori не знає inset, тому розтягуємо явно.
const FILL = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" } as const;

/** Рельєф горизонталями, як на картці заявки: тло, коли фото немає. */
export function Relief({ opacity = 0.5 }: { opacity?: number }) {
  return (
    <svg width="100%" height="100%" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" style={FILL}>
      <path d={RELIEF} fill="none" stroke={C.mark} strokeOpacity={opacity} strokeWidth={0.6} />
    </svg>
  );
}


/** Верхній рядок картки: стан і кількість постів праворуч. */
export function Top({ product: p }: { product: Product }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, fontSize: 28, color: C.ink }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginLeft: "auto" }}>
        {p.status && <div style={{ width: 18, height: 18, borderRadius: 999, background: STATUS[p.status] }} />}
        {p.sample ? "Зразок" : plural(p.posts.length)}
      </div>
    </div>
  );
}

/** Скруглена картка, як на сайті. Поле навколо прозоре: месенджер покаже під ним свій фон. */
export function Frame({ children, image }: { children: React.ReactNode; image?: string }) {
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", padding: 28, fontFamily: "Golos" }}>
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          borderRadius: 32,
          border: `2px solid ${C.line}`,
          background: C.bg,
          color: C.ink,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {image ? <img src={image} alt="" style={{ ...FILL, objectFit: "cover" }} /> : <Relief />}
        {/* Затемнення згори й знизу, як .card::after */}
        <div
          style={{
            ...FILL,
            backgroundImage: image
              ? "linear-gradient(0deg, rgba(11,12,12,1) 0%, rgba(11,12,12,0.88) 32%, rgba(11,12,12,0.2) 64%, rgba(11,12,12,0.5) 100%)"
              : "linear-gradient(0deg, rgba(20,21,21,1) 0%, rgba(20,21,21,0.85) 40%, rgba(20,21,21,0.3) 100%)",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: "40px 52px 48px" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Картка продукту: та сама, що в сітці на головній. */
export function ProductImage({ product: p, repo }: { product: Product; repo: string }) {
  const summary = cut(plain(p.summary), 120);
  return (
    <Frame image={blockImage(p.cover)}>
      <Top product={p} />
      <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
        <div style={{ fontSize: 26, color: C.mark }}>{repo}</div>
        <div style={{ marginTop: 6, fontSize: 68, fontWeight: 600, lineHeight: 1.08, letterSpacing: -1 }}>{fit(plain(p.title), 68, 2)}</div>
        {summary && <div style={{ marginTop: 18, fontSize: 30, lineHeight: 1.4, color: C.soft }}>{summary}</div>}
      </div>
    </Frame>
  );
}

/** Ширина тексту в картці: 1200 мінус поля (28) і відступи (52) з обох боків. */
const TEXT_WIDTH = 1040;

/**
 * Обрізає текст так, щоб він уміщався в lines рядків. Satori не вміє обрізати за рядками,
 * тому рахуємо за середньою шириною літери Golos (~0.6 кегля, із запасом).
 */
export const fit = (s: string, fontSize: number, lines: number, width = TEXT_WIDTH) => cut(s, Math.floor(width / (fontSize * 0.6)) * lines);

/** Пост: фото поста фоном картки, як у картки продукту. Згори продукт і дата, знизу назва й початок тексту. */
export function PostImage({ product: p, post, repo }: { product: Product; post: Post; repo: string }) {
  const photo = blockImage(post.cover) ?? firstImage(post.blocks) ?? blockImage(p.cover);
  const title = plain(post.title);
  // Довга назва дрібніша, щоб уміститися у два рядки.
  const big = title.length <= 34 ? 66 : 56;
  return (
    <Frame image={photo}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: C.soft }}>
        <span style={{ color: C.mark }}>{repo}</span>
        <span>/</span>
        <span>{fit(plain(p.title), 26, 1, 640)}</span>
        {post.date && <span style={{ marginLeft: "auto", color: C.mute }}>{post.date}</span>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
        <div style={{ fontSize: big, fontWeight: 600, lineHeight: 1.1, letterSpacing: -1 }}>{fit(title, big, 2)}</div>
        <div style={{ marginTop: 18, fontSize: 28, lineHeight: 1.45, color: C.soft }}>{fit(excerpt(post.blocks, 400), 28, 2)}</div>
      </div>
    </Frame>
  );
}
