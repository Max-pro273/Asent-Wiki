// Сповіщає Discord про дописи, які стали публічними між двома комітами.
// node scripts/notify-discord.mjs <до> <після> [--dry]
// Змінні середовища: SITE_URL, DISCORD_WEBHOOK. З --dry лише друкує повідомлення.
import { execFileSync } from "node:child_process";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import yaml from "js-yaml";
import { plain } from "@posticum/markup/rich";

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const [before, after = "HEAD"] = args.filter((a) => a !== "--dry");
const fail = (m) => {
  console.error(m);
  process.exit(1);
};

const siteUrl = (process.env.SITE_URL ?? "").trim().replace(/\/+$/, "");
const webhook = (process.env.DISCORD_WEBHOOK ?? "").trim();
if (!before) fail("node scripts/notify-discord.mjs <до> <після> [--dry]");
if (!/^https?:\/\//.test(siteUrl)) fail("SITE_URL має бути адресою сайту, наприклад https://example.com");
if (!dry && !/^https:\/\/(?:\w+\.)?discord\.com\/api\/webhooks\//.test(webhook)) fail("DISCORD_WEBHOOK порожній або не схожий на адресу вебхука");

const WAIT_MINUTES = 15;
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "pipe"] });
const text = (v) => (v == null ? "" : String(v));
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

/* ---------- що опубліковано в коміті ---------- */

/** Заміна залежності gray-matter на сирий yaml */
function parseMatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!m) return { matter: "", data: {}, content: raw };
  return {
    matter: m[1],
    data: yaml.load(m[1]) ?? {},
    content: raw.slice(m[0].length),
  };
}

/** Ті самі правила видимості, що й у src/lib/content.ts. Зразки (sample) не оголошуємо. */
function published(rev) {
  const files = new Set(git("ls-tree", "-r", "-z", "--name-only", rev, "--", "content").split("\0").filter((f) => f.endsWith(".md")));
  const read = (f) => parseMatter(git("show", `${rev}:${f}`));
  const posts = new Map();
  const products = new Map();
  for (const file of files) {
    const [, repo, slug, name, ...deeper] = file.split("/");
    if (!name || deeper.length || name === "product.md" || [repo, slug, name].some((s) => s.startsWith("_"))) continue;
    const dir = `content/${repo}/${slug}`;
    if (!files.has(`content/${repo}/repo.md`) || !files.has(`${dir}/product.md`)) continue;
    if (!products.has(dir)) products.set(dir, { dir, repo, slug, file: read(`${dir}/product.md`) });
    const product = products.get(dir);
    if (product.file.data.draft || product.file.data.sample === true) continue;
    const post = read(file);
    if (!post.data.draft) posts.set(file, { product, post, id: name.slice(0, -3) });
  }
  return posts;
}

/** Перейменований файл не є новим дописом. */
function renamed() {
  const parts = git("diff", "-z", "-M", "--name-status", "--diff-filter=R", before, after, "--", "content").split("\0");
  const map = new Map();
  for (let i = 0; i + 2 < parts.length; i += 3) map.set(parts[i + 2], parts[i + 1]);
  return map;
}

/* ---------- повідомлення ---------- */

function coverUrl(dir, value) {
  const ref = text(value).trim();
  // Discord не показує векторний SVG.
  if (/^https?:\/\//.test(ref)) return /\.(png|jpe?g|webp|avif|gif)$/i.test(new URL(ref).pathname) ? ref : undefined;
  if (!/\.(png|jpe?g|webp|avif|gif)$/i.test(ref)) return undefined;
  const parts = path.posix.join(dir.slice("content/".length), ref).split("/");
  return `${siteUrl}/media/${parts.map(encodeURIComponent).join("/")}`;
}

/** Перший звичайний абзац: без заголовків, медіа, карток, схем і коду. */
function excerpt(body) {
  const clean = body
    .replace(/\r/g, "")
    .replace(/^(```|~~~)[\s\S]*?^\1[ \t]*$/gm, "\n")
    .replace(/^[ \t]*(?::::|#|\||>|!\[|<|https?:\/\/\S+[ \t]*(?:\||$)).*$/gm, "\n")
    .replace(/^[^\s<>|*#`/\\][^<>|*#`/\\\n]*\.(?:png|jpe?g|webp|avif|gif|svg|mp4|webm|mov)[ \t]*(?:\|.*)?$/gim, "\n");
  const first = clean.split(/\n\s*\n/).map((p) => p.trim()).find(Boolean) ?? "";
  return cut(plain(first.replace(/\s*\n\s*/g, " ")), 350);
}

function message({ product, items }) {
  const { file, repo, slug, dir } = product;
  const title = plain(text(file.data.title) || slug);
  // Число такої довжини YAML округлив би, тому ID беремо з тексту шапки.
  const role = file.matter.match(/^discordRole:[ \t]*["']?(\d{17,20})["']?[ \t]*(?:#.*)?$/m)?.[1];
  if (file.data.discordRole != null && file.data.discordRole !== "" && !role)
    console.warn(`${dir}/product.md: discordRole не схожий на ID ролі, згадки не буде`);
  const page = `${siteUrl}/${encodeURIComponent(repo)}/${encodeURIComponent(slug)}`;
  // Discord дозволяє до 10 embed на повідомлення і 6000 знаків на всі.
  const embeds = items.slice(0, 10).map(({ post, id }) => {
    const heading = post.content.match(/^\s*#\s+(.+)\r?\n?/);
    const body = heading ? post.content.slice(heading[0].length) : post.content;
    const image = coverUrl(dir, post.data.cover) ?? (items.length === 1 ? coverUrl(dir, file.data.cover) : undefined);
    return {
      title: cut(plain(text(post.data.title) || heading?.[1].trim() || id), 150),
      // Окрема адреса поста: месенджери показують прев'ю саме цього поста, а сайт відкриває його на сторінці продукту.
      url: `${page}/${encodeURIComponent(id)}`,
      description: excerpt(body) || undefined,
      image: image && { url: image },
      footer: { text: cut(title, 50) },
    };
  });
  return {
    page,
    ids: items.map((i) => i.id),
    body: {
      content: `${items.length > 1 ? `# Нові дописи (${items.length})` : "# Новий допис"}: ${cut(title, 200)}\n${role ? `<@&${role}> ` : ""}`,
      embeds,
      // Жодних @everyone чи чужих ролей, навіть якщо вони трапляться в тексті.
      allowed_mentions: { parse: [], roles: role ? [role] : [] },
    },
  };
}

/* ---------- надсилання ---------- */

/** Чекає, доки хостинг викладе збірку з цими дописами. */
async function waitForPage({ page, ids }) {
  const until = Date.now() + WAIT_MINUTES * 60_000;
  let state;
  do {
    try {
      const res = await fetch(page, { headers: { "cache-control": "no-cache" }, signal: AbortSignal.timeout(20_000) });
      const html = await res.text();
      if (res.ok && ids.every((id) => html.includes(`id="${id}"`))) return;
      state = res.ok ? "допису на сторінці ще немає" : `HTTP ${res.status}`;
    } catch (e) {
      state = e.message;
    }
    console.log(`Чекаю ${page}: ${state}`);
    await sleep(15_000);
  } while (Date.now() < until);
  throw new Error(`${page} не оновилась за ${WAIT_MINUTES} хв (${state})`);
}

async function send(body) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    if (res.ok) return;
    if (res.status !== 429 || attempt === 5) throw new Error(`Discord відповів ${res.status}: ${cut(await res.text(), 500)}`);
    await sleep(Math.min(60, Number(res.headers.get("retry-after")) || 5) * 1000);
  }
}

try {
  git("cat-file", "-e", `${before}^{commit}`);
} catch {
  // Перший push гілки або переписана історія: порівнювати нема з чим.
  console.warn(`Коміт ${before} недоступний, сповіщень не буде`);
  process.exit(0);
}

const old = published(before);
const moves = renamed();
const groups = new Map();
for (const [file, item] of published(after)) {
  if (old.has(file) || old.has(moves.get(file))) continue;
  const { dir } = item.product;
  if (!groups.has(dir)) groups.set(dir, { product: item.product, items: [] });
  groups.get(dir).items.push(item);
}
if (!groups.size) console.log("Нових дописів немає");

for (const group of groups.values()) {
  group.items.sort((a, b) => a.id.localeCompare(b.id, "uk", { numeric: true }));
  const m = message(group);
  if (dry) {
    console.log(JSON.stringify(m.body, null, 2));
    continue;
  }
  try {
    await waitForPage(m);
    await send(m.body);
    console.log(`Надіслано: ${m.page}`);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
