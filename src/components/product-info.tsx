import type { Block, Product, Status } from "@/lib/content";
import { CoverFrame } from "./cover-frame";
import { Flow } from "@posticum/markup/react";
import { Picture } from "@posticum/markup/react";

/** Спільні частини картки продукту й шапки його сторінки. */

function plural(n: number) {
  const form = new Intl.PluralRules("uk").select(n);
  return `${n} ${form === "one" ? "пост" : form === "few" ? "пости" : "постів"}`;
}

const STATUS: Record<Status, { label: string; color: string }> = {
  paused: { label: "Зупинено або заморожено", color: "#a3a8a6" },
  active: { label: "У розробці", color: "#3ecf72" },
  done: { label: "Завершено", color: "#4c9dff" },
  cancelled: { label: "Скасовано", color: "#ff4d4d" },
};

/**
 * Картка без фото чи відео (схема вузлів або нічого) іде за темою сайту, а не лишається темною.
 * Темна лише картка з медіа: текст поверх фото читається на темному затемненні.
 */
export const plainCard = (cover?: Block) => (!cover || !["images", "video", "videoFile"].includes(cover.type) ? "" : undefined);

/** Картка в сітці: на широкому екрані дві колонки, на вузькому на всю ширину без відступів сторінки. */
const CARD = "(min-width: 40rem) 30rem, calc(100vw - 2.5rem)";
/** Шапка продукту: на всю ширину сторінки, max-w-6xl. */
export const WIDE = "(min-width: 72rem) 72rem, 100vw";

/** Вступне зображення: фото, кадр відео або схема вузлів, якщо медіа ще немає. sizes: ширина на екрані для вибору розміру фото. */
export function Cover({ block, eager = false, sizes = CARD }: { block: Block; eager?: boolean; sizes?: string }) {
  const fill = "absolute inset-0 size-full object-cover";
  const loading = eager ? "eager" : "lazy";
  if (block.type === "images") return <CoverFrame><Picture {...block.items[0]} alt="" loading={loading} sizes={sizes} className={fill} /></CoverFrame>;
  if (block.type === "video" && block.provider === "youtube")
    return (
      <CoverFrame>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://i.ytimg.com/vi/${block.id}/hqdefault.jpg`} alt="" width={480} height={360} loading={loading} className={fill} />
      </CoverFrame>
    );
  if (block.type === "videoFile") return <CoverFrame><video src={block.src} muted playsInline preload="metadata" className={fill} /></CoverFrame>;
  if (block.type === "flow")
    return (
      <div aria-hidden className="card-flow">
        <Flow source={block.source} />
      </div>
    );
  if (block.type === "error") return <p className="absolute inset-x-0 top-14 px-5 text-sm text-mark">{block.message}</p>;
  return null;
}

/** Верхній рядок: стан і кількість постів праворуч. */
export function CardTop({ product: p }: { product: Product }) {
  return (
    <div className="card-top">
      <span className="ml-auto flex shrink-0 items-center gap-2 text-sm">
        {p.status && (
          <span
            role="img"
            aria-label={`Статус: ${STATUS[p.status].label}`}
            title={STATUS[p.status].label}
            className="size-2.5 rounded-full"
            style={{ background: STATUS[p.status].color }}
          />
        )}
        {p.sample ? "Зразок" : plural(p.posts.length)}
      </span>
    </div>
  );
}
