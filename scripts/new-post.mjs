// npm run new -- product <репозиторій> <продукт> "Назва"
// npm run new -- post <репозиторій> <продукт> <файл> "Назва"
import fs from "node:fs";
import path from "node:path";

const [kind, repo, product, ...rest] = process.argv.slice(2);
const repos = fs.readdirSync("content").filter((r) => fs.existsSync(`content/${r}/repo.md`));
const fail = (m) => {
  console.error(m);
  process.exit(1);
};
const slugOk = (s) => /^[a-z0-9-]+$/.test(s ?? "");
if (!["product", "post"].includes(kind) || !repo || !product)
  fail(
    `npm run new -- product <репозиторій> <продукт> "Назва"\nnpm run new -- post <репозиторій> <продукт> <файл> "Назва"\nРепозиторії: ${repos.join(", ")}`,
  );
if (!repos.includes(repo)) fail(`Немає репозиторію «${repo}». Є: ${repos.join(", ")}`);
if (!slugOk(product)) fail("Назва папки: лише малі латинські літери, цифри й дефіс");

const d = new Date();
const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dir = path.join("content", repo, product);
const write = (file, body) => {
  fs.writeFileSync(file, body);
  console.log(`Створено ${file}`);
};

if (kind === "product") {
  const file = path.join(dir, "product.md");
  if (fs.existsSync(file)) fail(`Вже існує: ${file}`);
  fs.mkdirSync(dir, { recursive: true });
  write(
    file,
    `---
title: ${JSON.stringify(rest[0] ?? product)}
summary: ""
date: ${today}
cover: ""
role: ""
status: active
stack: []
links: {}
related: []
sections: []
draft: true
---
`,
  );
} else {
  const [name, title = name] = rest;
  if (!fs.existsSync(path.join(dir, "product.md"))) fail(`Немає продукту ${repo}/${product}`);
  if (!slugOk(name)) fail("Назва файлу: лише малі латинські літери, цифри й дефіс");
  const last = Math.max(0, ...fs.readdirSync(dir).map((f) => Number(f.match(/^(\d+)-.*\.md$/)?.[1] ?? 0)));
  write(
    path.join(dir, `${String(last + 1).padStart(2, "0")}-${name}.md`),
    `---
title: ${JSON.stringify(title)}
date: ${today}
---

`,
  );
}
