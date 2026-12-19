"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BOOT_ID } from "@/lib/boot";
import { Ruler, type RulerHandle } from "./ruler";

type Item = { slug: string; title: string; premium?: boolean };

/** Головний селектор: шкала лишається зверху під час читання, під нею панель обраної секції. */
export function RulerPicker({ items, panels }: { items: Item[]; panels: React.ReactNode[] }) {
  const [active, setActive] = useState(0);
  const ruler = useRef<RulerHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const current = useRef(0);
  const panelEls = useRef<(HTMLDivElement | null)[]>([]);

  function onMark(i: number) {
    const past = dock.current!.getBoundingClientRect().bottom - stage.current!.getBoundingClientRect().top;
    const old = panelEls.current[current.current];
    current.current = i;
    setActive(i);
    // Нову секцію показуємо з початку. Стару зсуваємо на ту саму відстань, тому вона зникає на місці, без стрибка.
    if (past <= 1 || !old) return;
    old.style.top = `${-past}px`;
    window.setTimeout(() => (old.style.top = ""), 260);
    window.scrollTo({ top: scrollY - past, behavior: "instant" });
  }

  // Категорія з адреси встановлюється без анімації.
  useLayoutEffect(() => {
    const sync = () => {
      const i = items.findIndex((it) => `#${it.slug}` === decodeURIComponent(location.hash));
      if (i >= 0) ruler.current?.move(i, false);
    };
    sync();
    addEventListener("hashchange", sync);
    return () => removeEventListener("hashchange", sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Висота сцени плавно переходить до висоти активної панелі.
  useLayoutEffect(() => {
    const el = panelEls.current[active]!;
    const ro = new ResizeObserver(() => {
      if (stage.current) stage.current.style.height = `${el.offsetHeight}px`;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

  useEffect(() => {
    // Переходи вмикаються після першого показу, щоб початковий стан з'явився одразу.
    const id = window.setTimeout(() => {
      document.getElementById(BOOT_ID)?.remove();
      const el = stage.current;
      if (!el) return;
      // Спершу браузер застосовує початковий стан, інакше він зіграв би перехід від першої секції.
      [...el.children].forEach((p) => getComputedStyle(p).opacity);
      void el.offsetHeight;
      el.dataset.ready = "";
    }, 60);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-10">
      <div ref={dock} className="picker-dock">
      <Ruler
        ref={ruler}
        tabs
        label="Розділи портфоліо"
        items={items.map(({ slug, ...it }) => ({ id: slug, ...it }))}
        onMark={onMark}
        onRest={(i) => {
          // Адресу оновлюємо в кінці; власний history.state не змушує роутер перемальовувати сторінку.
          const hash = `#${items[i].slug}`;
          if (location.hash !== hash) history.replaceState(history.state, "", hash);
        }}
      />
      </div>
      <div ref={stage} className="stage">
        {items.map((it, i) => (
          <div
            key={it.slug}
            ref={(el) => {
              panelEls.current[i] = el;
            }}
            role="tabpanel"
            id={`panel-${it.slug}`}
            aria-labelledby={`tab-${it.slug}`}
            inert={i !== active}
            data-side={i < active ? "left" : i > active ? "right" : "in"}
          >
            {panels[i]}
          </div>
        ))}
      </div>
    </div>
  );
}
