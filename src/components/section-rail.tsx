"use client";

import { useEffect, useRef, useState } from "react";
import type { RulerHandle } from "./ruler";
import { SectionDock } from "./section-dock";
import { Rich } from "@posticum/markup/react";
import { withBase } from "@/lib/base";

type Item = { id: string; title: string };

/**
 * Розділи сторінки: праворуч вертикальний руллер, на вузьких екранах шкала внизу.
 * base: адреса сторінки. Поки читаєте пост, в адресі стоїть «base/пост», тож скопійоване посилання
 * дає в месенджері прев'ю саме цього поста.
 */
export function SectionRail({ items, base }: { items: Item[]; base?: string }) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const needle = useRef<HTMLSpanElement>(null);
  const trail = useRef<HTMLSpanElement>(null);
  const dock = useRef<Pick<RulerHandle, "follow">>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = innerHeight * 0.35;
      const atEnd = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      let i = 0;
      const tops = items.map((it, k) => {
        const el = document.getElementById(it.id);
        const y = el ? el.getBoundingClientRect().top : Infinity;
        if (y <= line) i = k;
        return y;
      });
      if (atEnd) i = items.length - 1;
      setActive(i);
      if (base && items.length) {
        // Сайт експортується з кінцевою «/» в адресах (trailingSlash), а на GitHub Pages ще й із префіксом репозиторію.
        const url = withBase(atEnd || tops[0] <= line ? `${base}/${encodeURIComponent(items[i].id)}/` : `${base}/`);
        if (location.pathname !== url || location.hash) history.replaceState(history.state, "", url);
      }

      // Прогрес міряємо від лінії, до якої веде перехід до розділу. На останньому екрані точка відліку
      // плавно спускається до низу, тож короткі розділи наприкінці теж проходяться, а кінець сторінки є кінцем шкали.
      const left = document.documentElement.scrollHeight - innerHeight - scrollY;
      const start = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const last = Math.max(1, Math.min(innerHeight, left + scrollY));
      const eye = start + (innerHeight - start) * Math.max(0, 1 - left / last);
      const bottom = document.getElementById(items[items.length - 1]?.id ?? "")?.getBoundingClientRect().bottom ?? 0;
      const marks = [...tops, Math.max(bottom, (tops[tops.length - 1] ?? 0) + 1)];
      let k = 0;
      while (k < items.length - 1 && marks[k + 1] <= eye + 1) k++;
      const part = atEnd ? 1 : Math.max(0, Math.min(1, (eye - marks[k]) / (marks[k + 1] - marks[k])));
      if (atEnd) k = items.length - 1;

      const li = list.current?.children[k] as HTMLElement | undefined;
      if (li) {
        const y = li.offsetTop + part * li.offsetHeight;
        needle.current!.style.transform = `translateY(${y}px)`;
        // Стискаємо смугу на повну висоту, а не розтягуємо 1px: за дробового масштабу екрана
        // браузер округлює такий піксель, і похибка множиться на всю довжину.
        trail.current!.style.transform = `scaleY(${y / Math.max(1, trail.current!.offsetHeight)})`;
      }
      dock.current?.follow(k + part, i);
    };
    const request = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
    };
  }, [items, base]);

  useEffect(() => {
    const ol = list.current;
    const li = ol?.children[active] as HTMLElement | undefined;
    if (!ol || !li) return;
    // Довгий список прокручується слідом за читанням, сама сторінка при цьому не рухається.
    const box = ol.parentElement!;
    if (li.offsetTop < box.scrollTop || li.offsetTop + li.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = li.offsetTop - box.clientHeight / 2;
  }, [active]);

  if (!items.length) return null;

  return (
    <>
      <nav aria-label="Розділи" className="sticky top-14 hidden max-h-[calc(100dvh-5.5rem)] self-start overflow-y-auto pt-12 [scrollbar-width:none] lg:block">
        <ol ref={list} className="rail relative pb-3">
          {items.map((it, i) => (
            <li key={it.id}>
              <a
                href={`#${encodeURIComponent(it.id)}`}
                aria-current={i === active ? "location" : undefined}
                className={`block min-h-[50px] pr-2 pb-4 pl-9 text-sm leading-5 hover:text-mark ${
                  i === active ? "font-medium text-ink" : "text-mute"
                }`}
              >
                <Rich text={it.title} links={false} />
              </a>
            </li>
          ))}
          {/* Пройдена частина шкали та позначка, що рухається разом із читанням. */}
          <span
            ref={trail}
            aria-hidden
            className="absolute top-[9px] bottom-0 left-0 w-0.5 origin-top [transform:scaleY(0)] bg-mark transition-transform duration-100 ease-linear motion-reduce:transition-none"
          />
          <span
            ref={needle}
            aria-hidden
            className="absolute top-[9px] left-0 h-0.5 w-7 bg-mark transition-transform duration-100 ease-linear motion-reduce:transition-none"
          />
        </ol>
      </nav>
      {items.length > 1 && <SectionDock ref={dock} items={items} />}
    </>
  );
}
