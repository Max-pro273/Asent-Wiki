/**
 * Префікс адрес сайту на GitHub Pages (username.github.io/<репозиторій>). Порожній для власного домену.
 * Задається під час збірки змінною NEXT_PUBLIC_BASE_PATH; next.config передає його і в basePath.
 * <Link> додає його сам, а адреси для <img>, history та location потрібно складати через withBase.
 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const withBase = (href: string) => (href.startsWith("/") && !href.startsWith("//") ? BASE + href : href);

/** Шлях сторінки без префікса: для порівняння з адресами з вмісту. */
export const withoutBase = (pathname: string) => (BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) || "/" : pathname);
