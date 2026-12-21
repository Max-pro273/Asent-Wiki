import { createEnricher, type Block } from "@posticum/markup";
import { techIcon } from "@posticum/markup/icons";
import { Blocks as View } from "@posticum/markup/react";

// Один на всю збірку: однакові посилання й фото запитуються лише раз.
const enricher = createEnricher({ logo: (site) => techIcon(site)?.path });

/** Блоки поста з розмірами зовнішніх фото й передоглядом посилань. Дані беруться під час збірки. */
export async function Blocks({ blocks }: { blocks: Block[] }) {
  return <View blocks={await enricher.blocks(blocks)} />;
}
