"use client";

import { THEME_KEY } from "@/lib/theme";

function toggle() {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const next = (root.dataset.theme ?? system) === "dark" ? "light" : "dark";
  // Вибір, що збігається із системою, не зберігаємо: далі сайт знову йде за нею.
  if (next === system) delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    if (next === system) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, next);
  } catch {
    // Сховище може бути заборонене, тоді тема діє до перезавантаження.
  }
}

/** Іконка не залежить від теми, тому збігається на сервері й у браузері. */
export function ThemeToggle() {
  return (
    <button type="button" onClick={toggle} aria-label="Змінити тему" title="Змінити тему" className="theme-toggle">
      <svg viewBox="0 0 20 20" aria-hidden>
        <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" />
      </svg>
    </button>
  );
}
