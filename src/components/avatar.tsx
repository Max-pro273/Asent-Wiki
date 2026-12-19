import Image from "next/image";
import { getAvatar } from "@/lib/content";
import { site } from "@/site.config";
import { plain } from "@posticum/markup/rich";

export function Avatar() {
  const src = getAvatar();
  const box = "size-36 shrink-0 rounded-full sm:size-40";
  if (src)
    return (
      // React додає <link rel=preload> до кожного нелінивого фото поза <picture>, і браузер попереджає, що він зайвий.
      // Фото й так є в початковому HTML, тож браузер знаходить його одразу.
      <picture className="contents">
        <Image src={src} alt={plain(site.name)} width={320} height={320} loading="eager" fetchPriority="high" draggable={false} className={`${box} object-cover`} />
      </picture>
    );
  const initials = plain(site.name).split(" ").map((w) => w[0]).join("").slice(0, 2);
  return (
    <div aria-hidden className={`${box} grid place-items-center border border-line bg-fill text-3xl text-mute`}>
      {initials}
    </div>
  );
}
