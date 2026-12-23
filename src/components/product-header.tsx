import Link from "next/link";
import type { Product, Repo } from "@/lib/content";
import { CardTop, Cover, WIDE, plainCard } from "./product-info";
import { Rich } from "@posticum/markup/react";

/** Шапка сторінки продукту: та сама картка, але широка й з усією основною інформацією. */
export function ProductHeader({ product: p, sections }: { product: Product; sections: Repo[] }) {
  // Один розділ і так видно з посилання «назад».
  const many = sections.length > 1;
  return (
    <header className="card card-wide" data-plain={plainCard(p.cover)}>
      {p.cover && <Cover block={p.cover} eager sizes={WIDE} />}
      <CardTop product={p} />
      <div className="card-text">
        <h1 className="max-w-[24ch] text-3xl leading-[1.12] font-semibold tracking-tight sm:text-5xl"><Rich text={p.title} /></h1>
        {p.summary && <p className="mt-4 max-w-[60ch] leading-relaxed text-mute sm:text-lg"><Rich text={p.summary} /></p>}
        {(many || p.facts.length > 0 || p.links.length > 0) && (
          <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
            {p.facts.map((f) => (
              <div key={f.label}>
                <dt className="text-sm text-mute">{f.label}</dt>
                <dd className="mt-0.5"><Rich text={f.value} /></dd>
              </div>
            ))}
            {many && (
              <div>
                <dt className="text-sm text-mute">Розділи</dt>
                <dd className="mt-0.5 flex flex-wrap gap-x-5 gap-y-1">
                  {sections.map((s) => (
                    <Link key={s.slug} href={`/#${s.slug}`} className="underline decoration-mark underline-offset-4 hover:text-mark">
                      <Rich text={s.title} links={false} />
                    </Link>
                  ))}
                </dd>
              </div>
            )}
            {p.links.length > 0 && (
              <div>
                <dt className="text-sm text-mute">Посилання</dt>
                <dd className="mt-0.5 flex flex-wrap gap-x-5 gap-y-1">
                  {p.links.map((l) => (
                    <a key={l.label} href={l.href} className="underline decoration-mark underline-offset-4 hover:text-mark">
                      <Rich text={l.label} links={false} />
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </header>
  );
}
