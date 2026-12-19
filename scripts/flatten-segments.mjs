// Next 16 у статичному експорті кладе дані сегментів для попереднього завантаження у вкладені папки
// (__next.$d$repo/$d$product/__PAGE__.txt), а браузер запитує їх однією назвою через крапки
// (__next.$d$repo.$d$product.__PAGE__.txt). Сервера, що переписав би адресу, на GitHub Pages немає,
// тому після збірки поруч кладемо копії з «плоскими» назвами. Без цього переходи працюють, але з 404 у консолі.
import fs from "node:fs";
import path from "node:path";

const out = path.resolve("out");
let copied = 0;

function flatten(dir, prefix, target) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const name = `${prefix}.${e.name}`;
    const from = path.join(dir, e.name);
    if (e.isDirectory()) flatten(from, name, target);
    else if (!fs.existsSync(path.join(target, name))) {
      fs.copyFileSync(from, path.join(target, name));
      copied++;
    }
  }
}

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === "_next") continue;
    const full = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) flatten(full, e.name, dir);
    else walk(full);
  }
}

if (fs.existsSync(out)) walk(out);
console.log(`flatten-segments: ${copied} файлів`);
