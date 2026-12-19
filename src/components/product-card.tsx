import Link from "next/link";
import type { Product } from "@/lib/content";
import { CardTop, Cover, plainCard } from "./product-info";
import { Rich } from "@posticum/markup/react";

/** Картка на головній: уся веде на сторінку продукту. Під курсором злегка нахиляється (.tilt-grid). */
export function ProductCard({ product: p }: { product: Product }) {
  return (
    <div className="tilt tilt-grid">
    <article className="card card-link" data-plain={plainCard(p.cover)}>
      {p.cover && <Cover block={p.cover} />}
      <CardTop product={p} />
      <div className="card-text">
        <h3 className="text-xl leading-snug font-semibold">
          <Link href={p.href} className="after:absolute after:inset-0">
            <Rich text={p.title} links={false} />
          </Link>
        </h3>
        {p.summary && (
          <div className="card-more">
            <p className="min-h-0 overflow-hidden">
              <span className="mt-3 line-clamp-3 leading-relaxed text-mute"><Rich text={p.summary} links={false} /></span>
            </p>
          </div>
        )}
      </div>
    </article>
    </div>
  );
}

