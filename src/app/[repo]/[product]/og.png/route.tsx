import { findProduct } from "@/lib/content";
import { ProductImage, render } from "@/lib/og";
import { plain } from "@posticum/markup/rich";

/** Прев'ю посилання на продукт: його картка з фото, назвою, стеком і кількістю постів. */
// Файл og.png, а не opengraph-image: GitHub Pages визначає тип за розширенням, і месенджери отримують image/png.
export const dynamic = "force-static";

// Картинки малюються під час збірки, тож на хостингу не потрібні ні фото з content, ні запит шрифту.
export { generateStaticParams } from "../page";

export async function GET(_: Request, { params }: { params: Promise<{ repo: string; product: string }> }) {
  const { repo, product } = await params;
  const found = findProduct(repo, product)!;
  return render(<ProductImage product={found.product} repo={plain(found.repo.title)} />);
}

