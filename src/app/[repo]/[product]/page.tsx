import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/blocks";
import { ProductHeader } from "@/components/product-header";
import { SiteHeader } from "@/components/site-header";
import { SectionRail } from "@/components/section-rail";
import { findProduct, getRelated, getRepos } from "@/lib/content";
import { Rich } from "@posticum/markup/react";
import { PageTransition } from "@/components/page-transition";
import { plain } from "@posticum/markup/rich";
import { ogImage } from "@/lib/og-meta";

type Props = { params: Promise<{ repo: string; product: string }> };

// Статичний експорт: невідомі адреси віддають 404, а не рендеряться на сервері.
export const dynamicParams = false;

export const generateStaticParams = () =>
  getRepos().flatMap((r) =>
    // Продукт із кількох репозиторіїв має одну адресу: у своєму.
    r.products.filter((p) => p.repo === r.slug).map((p) => ({ repo: r.slug, product: p.slug })),
  );

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { repo, product } = await params;
  const found = findProduct(repo, product);
  if (!found) return {};
  return {
    title: plain(found.product.title),
    description: plain(found.product.summary),
    ...ogImage(found.product.href, plain(found.product.title)),
  };
}

export default async function ProductPage({ params }: Props) {
  const { repo: r, product: p } = await params;
  const found = findProduct(r, p);
  if (!found) notFound();
  const { repo, product } = found;
  const related = getRelated(product);
  const sections = getRepos().filter((x) => product.sections.includes(x.slug));
  return (
    <PageTransition>
      <SiteHeader
        back={{ href: `/#${repo.slug}`, label: repo.title }}
        className="max-w-6xl"
      />
      <div className="mx-auto max-w-6xl px-5 pb-24 max-lg:pb-44 sm:px-10">
        <div className="mt-2">
          <ProductHeader product={product} sections={sections} />
        </div>

        <div className="gap-x-16 lg:grid lg:grid-cols-[minmax(0,1fr)_14rem]">
          <main className="min-w-0">
            {product.lead.length > 0 && (
              <div className="pt-12">
                <Blocks blocks={product.lead} />
              </div>
            )}
            {product.posts.map((post) => (
              <section
                key={post.id}
                id={post.id}
                className="border-t border-line py-12 first:border-t-0"
              >
                {post.date && (
                  <p className="text-sm text-mute tabular-nums">{post.date}</p>
                )}
                <h2 className="mt-1 mb-6 text-2xl leading-snug font-semibold">
                  <Rich text={post.title} />
                </h2>
                <Blocks blocks={post.blocks} />
              </section>
            ))}
            {product.posts.length === 0 && (
              <p className="pt-12 text-mute">
                Постів про цей продукт ще немає.
              </p>
            )}
            {related.length > 0 && (
              <aside className="border-t border-line py-12">
                <h2 className="text-lg font-semibold">Пов’язані продукти</h2>
                <ul className="mt-4 space-y-2">
                  {related.map((x) => (
                    <li key={x.href}>
                      <Link href={x.href} className="hover:text-mark">
                        <Rich text={x.title} links={false} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </main>
          <SectionRail
            base={product.href}
            items={product.posts.map(({ id, title }) => ({ id, title }))}
          />
        </div>
      </div>
    </PageTransition>
  );
}
