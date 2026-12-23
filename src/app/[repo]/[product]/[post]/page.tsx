import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostJump } from "@/components/post-jump";
import { findProduct, getRepos } from "@/lib/content";
import { excerpt } from "@/lib/og";
import { plain } from "@posticum/markup/rich";
import { site } from "@/site.config";
import { ogImage } from "@/lib/og-meta";
import ProductPage from "../page";

/**
 * Посилання на окремий пост: /репозиторій/продукт/пост. Месенджери не бачать «#пост» в адресі,
 * тому для власного прев'ю (назва й фото поста) пост має свою адресу. Показує ту саму сторінку продукту.
 */
type Props = { params: Promise<{ repo: string; product: string; post: string }> };

const find = async (params: Props["params"]) => {
  const { repo, product, post } = await params;
  const found = findProduct(repo, product);
  const item = found?.product.posts.find((p) => p.id === post);
  return found && item ? { ...found, post: item } : null;
};

// Статичний експорт: невідомі адреси віддають 404, а не рендеряться на сервері.
export const dynamicParams = false;

export const generateStaticParams = () =>
  getRepos().flatMap((r) => r.products.filter((p) => p.repo === r.slug).flatMap((p) => p.posts.map((post) => ({ repo: r.slug, product: p.slug, post: post.id }))));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params);
  if (!found) return {};
  const title = `${plain(found.post.title)}. ${plain(found.product.title)}`;
  const description = excerpt(found.post.blocks, 200) || plain(found.product.summary);
  const og = ogImage(`${found.product.href}/${found.post.id}`, title);
  return { title, description, openGraph: { title, description, type: "article", siteName: plain(site.name), locale: site.locale, ...og.openGraph }, twitter: og.twitter };
}

export default async function PostPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { repo, product, post } = found;
  return (
    <>
      <ProductPage params={Promise.resolve({ repo: repo.slug, product: product.slug })} />
      <PostJump id={post.id} />
    </>
  );
}
