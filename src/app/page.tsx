import { Blocks } from "@/components/blocks";
import { Hero } from "@/components/hero";
import { PageTransition } from "@/components/page-transition";
import { ProductCard } from "@/components/product-card";
import { RulerPicker } from "@/components/ruler-picker";
import { SiteHeader } from "@/components/site-header";
import { getIntro, getRepos } from "@/lib/content";
import { site } from "@/site.config";
import { Rich } from "@posticum/markup/react";

/** Головна: шапка з site.config.ts, далі шкала вкладок: вступ із content/index.md і розділи з content/. */
export default function Home() {
  const repos = getRepos();
  const intro = getIntro();

  return (
    <PageTransition>
      <main className="overflow-x-clip pb-24">
        <SiteHeader />
        <Hero />
        <RulerPicker
          items={[
            ...(intro ? [{ slug: intro.slug, title: intro.tab, premium: true }] : []),
            ...repos.map(({ slug, title }) => ({ slug, title })),
          ]}
          panels={[
            ...(intro
              ? [
                  <section key={intro.slug} className="mx-auto max-w-3xl pt-10 pb-2">
                    {intro.title && (
                      <h2 className="mb-6 text-3xl leading-tight font-semibold tracking-tight">
                        <Rich text={intro.title} />
                      </h2>
                    )}
                    <Blocks blocks={intro.blocks} />
                  </section>,
                ]
              : []),
            ...repos.map((r) => {
              const products = site.order === "newest" ? [...r.products].reverse() : r.products;
              return (
                <section key={r.slug} className="min-h-96 pt-10 pb-2">
                  {products.length ? (
                    <div className="grid gap-8 sm:grid-cols-2">
                      {products.map((p) => (
                        <ProductCard key={p.slug} product={p} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-mute">{site.labels.empty}</p>
                  )}
                </section>
              );
            }),
          ]}
        />
      </main>
    </PageTransition>
  );
}
