import { notFound } from "next/navigation";
import { getRepos } from "@/lib/content";
import { BASE } from "@/lib/base";

// Статичний експорт: невідомі адреси віддають 404, а не рендеряться на сервері.
export const dynamicParams = false;

export const generateStaticParams = () => getRepos().map((r) => ({ repo: r.slug }));

/**
 * Репозиторій не має окремої сторінки: адреса веде на його позицію руллера.
 * На статичному хостингу немає серверного переходу, тож працює meta refresh (і без JavaScript).
 */
export default async function RepoPage({ params }: { params: Promise<{ repo: string }> }) {
  const { repo } = await params;
  const found = getRepos().find((r) => r.slug === repo);
  if (!found) notFound();
  const to = `${BASE}/#${encodeURIComponent(repo)}`;
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${to}`} />
      <link rel="canonical" href={to} />
      <main className="mx-auto max-w-3xl px-5 py-16">
        <a href={to} className="rich-link">{found.title}</a>
      </main>
    </>
  );
}
