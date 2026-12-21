/** Обрана вручну тема. Немає запису: сайт іде за темою системи. */
export const THEME_KEY = "theme";

/** Ставить обрану тему. Виконується й рядком до першого кадру, тому не посилається ні на що зовні. */
export function restoreTheme() {
  try {
    const t = localStorage.getItem("theme");
    if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
  } catch {}
}
