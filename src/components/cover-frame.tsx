"use client";

import { useEffect, useRef } from "react";

/** Скелетон обкладинки: мерехтить під зображенням, доки воно вантажиться. Без скриптів фото все одно видно. */
export function CoverFrame({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    const done = () => {
      el.dataset.loaded = "";
    };
    const img = el.querySelector("img");
    const video = el.querySelector("video");
    if (img?.complete || (video && video.readyState >= 2) || (!img && !video)) return done();
    // Ці події не спливають, тому слухаємо на шляху вниз.
    const events = ["load", "error", "loadeddata"];
    events.forEach((e) => el.addEventListener(e, done, true));
    return () => events.forEach((e) => el.removeEventListener(e, done, true));
  }, []);
  return (
    <div ref={root} className="cover">
      {children}
    </div>
  );
}
