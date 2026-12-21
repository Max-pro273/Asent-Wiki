import { getAvatar } from "@/lib/content";
import { C, cut, Frame, imageData, Relief, render } from "@/lib/og";
import { plain } from "@posticum/markup/rich";
import { site } from "@/site.config";

/** Прев'ю головної (і всіх сторінок без власного): логотип, назва, підзаголовок і опис на тлі рельєфу. */
// Файл og.png, а не opengraph-image: GitHub Pages визначає тип за розширенням, і месенджери отримують image/png.
export const dynamic = "force-static";


export async function GET() {
  const avatar = imageData(getAvatar() ?? undefined);
  return render(
    <Frame>
      <Relief opacity={0.35} />
      <div style={{ display: "flex", alignItems: "center", gap: 48, marginTop: "auto" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {avatar && <img src={avatar} alt="" width={200} height={200} style={{ borderRadius: 999, border: `3px solid ${C.line}`, objectFit: "cover" }} />}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 72, fontWeight: 600, lineHeight: 1.05, letterSpacing: -1 }}>{plain(site.name)}</div>
          <div style={{ marginTop: 10, fontSize: 34, color: C.mark }}>{plain(site.tagline)}</div>
          <div style={{ marginTop: 22, fontSize: 28, lineHeight: 1.45, color: C.soft }}>{cut(plain(site.about.join(" ")), 140)}</div>
        </div>
      </div>
    </Frame>,
  );
}

