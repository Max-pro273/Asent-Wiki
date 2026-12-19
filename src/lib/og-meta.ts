/** Картинка прев'ю для метаданих. Шлях від кореня сайту: metadataBase (SITE_URL) додає домен і префікс репозиторію. */
export function ogImage(path: string, alt: string) {
  const images = [{ url: `${path.replace(/\/$/, "")}/og.png`, width: 1200, height: 630, alt, type: "image/png" }];
  return { openGraph: { images }, twitter: { card: "summary_large_image" as const, images } };
}
