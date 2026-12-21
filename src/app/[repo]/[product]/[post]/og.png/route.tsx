import { findProduct } from "@/lib/content";
import { PostImage, render } from "@/lib/og";
import { plain } from "@posticum/markup/rich";

/** Прев'ю посилання на пост: його назва, дата, початок тексту й перше фото. */
// Файл og.png, а не opengraph-image: GitHub Pages визначає тип за розширенням, і месенджери отримують image/png.
export const dynamic = "force-static";

// Картинки малюються під час збірки, тож на хостингу не потрібні ні фото з content, ні запит шрифту.
export { generateStaticParams } from "../page";

export async function GET(_: Request, { params }: { params: Promise<{ repo: string; product: string; post: string }> }) {
  const { repo, product, post } = await params;
  const found = findProduct(repo, product)!;
  const item = found.product.posts.find((p) => p.id === post)!;
  return render(<PostImage product={found.product} post={item} repo={plain(found.repo.title)} />);
}

