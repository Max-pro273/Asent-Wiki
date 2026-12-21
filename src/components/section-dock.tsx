"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { Ruler, type RulerHandle, type RulerItem } from "./ruler";

/** Розділи на вузьких екранах: шкала внизу екрана поверх градієнта. Рухається за читанням і сама веде до розділів. */
export function SectionDock({ items, ref }: { items: RulerItem[]; ref: React.Ref<Pick<RulerHandle, "follow">> }) {
  const ruler = useRef<RulerHandle>(null);
  // Поки сторінка їде до обраного розділу, проміжні розділи не зсувають шкалу.
  const unlock = useRef<(() => void) | null>(null);

  useImperativeHandle(ref, () => ({
    follow(pos, active) {
      if (!unlock.current) ruler.current?.follow(pos, active);
    },
  }));

  useEffect(
    () => () => {
      unlock.current?.();
    },
    [],
  );

  function travel(i: number) {
    unlock.current?.();
    const el = document.getElementById(items[i].id);
    if (!el) return;
    el.scrollIntoView();
    const done = () => {
      clearTimeout(timer);
      removeEventListener("scrollend", arrived);
      unlock.current = null;
    };
    // Адресу за прокруткою оновлює SectionRail.
    const arrived = done;
    const timer = window.setTimeout(arrived, 1500);
    addEventListener("scrollend", arrived);
    unlock.current = done;
  }

  return (
    <nav aria-label="Розділи" className="dock lg:hidden">
      <Ruler ref={ruler} label="Розділи" items={items} onGo={travel} />
    </nav>
  );
}
