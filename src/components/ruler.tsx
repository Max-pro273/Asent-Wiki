"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Rich } from "@posticum/markup/react";

const STEP = 150; // ширина секції, така сама як у globals.css
const SLIDE = 600; // мс, тривалість руху шкали

export type RulerItem = { id: string; title: string; /** Виділена секція. */ premium?: boolean };
export type RulerHandle = {
  /** Рухає шкалу ззовні, не викликаючи onGo. Під час перетягування ігнорується. */
  move: (i: number, animate: boolean) => void;
  /** Веде шкалу за читанням: pos у секціях, дробова частина є прогресом усередині секції active. */
  follow: (pos: number, active: number) => void;
};

type Props = {
  items: RulerItem[];
  label: string;
  /** Секції керують панелями (tab) або лише ведуть до розділів сторінки. */
  tabs?: boolean;
  /** Секції є варіантами вибору (radiogroup), вигляд як у вкладок. */
  select?: boolean;
  ref?: React.Ref<RulerHandle>;
  /** Секція під позначкою змінилася, зокрема під час перетягування. */
  onMark?: (i: number) => void;
  /** Користувач обрав секцію, шкала почала рух до неї. */
  onGo?: (i: number) => void;
  /** Шкала зупинилася на обраній користувачем секції. */
  onRest?: (i: number) => void;
};

/** Шкала з секціями: перетягування, горизонтальне прокручування, натискання або стрілки. */
export function Ruler({ items, label, tabs = false, select = false, ref, onMark, onGo, onRest }: Props) {
  const big = tabs || select;
  const [active, setActive] = useState(0);
  const ruler = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const pos = useRef(0);
  const settle = useRef(0);
  const wheelTimer = useRef(0);
  const current = useRef(0);
  const drag = useRef<{ id: number; x: number; from: number; lastX: number; lastT: number; v: number; moved: boolean } | null>(null);
  const swallowClick = useRef(false);

  const end = (items.length - 1) * STEP;
  const clamp = (i: number) => Math.max(0, Math.min(items.length - 1, i));

  function paint() {
    track.current!.style.transform = `translate3d(${-pos.current}px,0,0)`;
  }

  function mark(i: number) {
    if (i === current.current) return;
    current.current = i;
    setActive(i);
    onMark?.(i);
  }

  /** Зупиняє шкалу там, де вона зараз видима, тому рух можна перехопити без ривка. */
  function hold() {
    clearTimeout(settle.current);
    const el = track.current!;
    pos.current = -new DOMMatrix(getComputedStyle(el).transform).m41;
    el.style.transition = "none";
    paint();
  }

  /** Плавно веде шкалу до секції. Рух виконує CSS-перехід, тож він не залежить від навантаження сторінки. */
  function slide(i: number) {
    clearTimeout(settle.current);
    track.current!.style.transition = `transform ${SLIDE}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    pos.current = i * STEP;
    paint();
  }

  function go(i: number) {
    mark(i);
    slide(i);
    onGo?.(i);
    settle.current = window.setTimeout(() => onRest?.(i), SLIDE);
  }

  useImperativeHandle(ref, () => ({
    move(i, animate) {
      if (drag.current?.moved || wheelTimer.current) return;
      mark(i);
      if (animate) return slide(i);
      hold();
      pos.current = i * STEP;
      paint();
    },
    follow(p, i) {
      if (drag.current?.moved || wheelTimer.current) return;
      clearTimeout(settle.current);
      mark(i);
      track.current!.style.transition = "transform 120ms linear";
      pos.current = p * STEP;
      paint();
    },
  }));

  // Обробник прокручування живе довше за один рендер, тому бере найсвіжіші функції звідси.
  const onWheel = useRef<(e: WheelEvent) => void>(undefined);
  useEffect(() => {
    onWheel.current = (e) => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (Math.abs(dx) < Math.abs(e.shiftKey ? 0 : e.deltaY) || !dx) return;
      e.preventDefault();
      hold();
      pos.current = Math.max(0, Math.min(end, pos.current + dx));
      mark(clamp(Math.round(pos.current / STEP)));
      paint();
      clearTimeout(wheelTimer.current);
      wheelTimer.current = window.setTimeout(() => {
        wheelTimer.current = 0;
        go(clamp(Math.round(pos.current / STEP)));
      }, 120);
    };
  });
  useEffect(() => {
    const el = ruler.current!;
    // Кольори назв змінюються плавно лише після першого показу.
    const ready = window.setTimeout(() => {
      buttons.current.forEach((b) => b && getComputedStyle(b).color);
      el.dataset.ready = "";
    }, 100);
    const wheel = (e: WheelEvent) => onWheel.current?.(e);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      clearTimeout(ready);
      clearTimeout(settle.current);
      clearTimeout(wheelTimer.current);
      wheelTimer.current = 0;
      el.removeEventListener("wheel", wheel);
    };
  }, []);

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0 || !e.isPrimary) return;
    swallowClick.current = false;
    drag.current = { id: e.pointerId, x: e.clientX, from: pos.current, lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false };
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < 5) return;
      d.moved = true;
      hold();
      d.x = e.clientX;
      d.from = pos.current;
      ruler.current!.setPointerCapture(e.pointerId);
      ruler.current!.dataset.drag = "";
    }
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) d.v = 0.6 * d.v + 0.4 * ((d.lastX - e.clientX) / dt);
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    const raw = d.from - (e.clientX - d.x);
    // За краями шкала чинить опір.
    pos.current = raw < 0 ? raw / 4 : raw > end ? end + (raw - end) / 4 : raw;
    mark(clamp(Math.round(pos.current / STEP)));
    paint();
  }

  function onPointerEnd(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    delete ruler.current!.dataset.drag;
    swallowClick.current = e.type === "pointerup";
    const v = e.timeStamp - d.lastT > 80 ? 0 : d.v;
    go(clamp(Math.round((pos.current + v * 120) / STEP)));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const next = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = clamp(next);
    go(i);
    buttons.current[i]?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={ruler}
      className="ruler"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClickCapture={(e) => {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        e.stopPropagation();
      }}
    >
      <div className="ruler-fade">
        <div ref={track} role={tabs ? "tablist" : select ? "radiogroup" : "group"} aria-label={label} className="ruler-track" onKeyDown={onKeyDown}>
          {items.map((it, i) => (
            <button
              key={it.id}
              data-premium={it.premium || undefined}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              {...(tabs
                ? { role: "tab", id: `tab-${it.id}`, "aria-controls": `panel-${it.id}`, "aria-selected": i === active }
                : select
                  ? { role: "radio", "aria-checked": i === active }
                  : { "aria-current": i === active ? ("location" as const) : undefined })}
              tabIndex={i === active ? 0 : -1}
              onClick={() => go(i)}
              className={`h-24 px-2 pb-11 font-medium transition-colors duration-300 outline-offset-[-6px] ${
                big ? "text-lg" : "text-[15px] leading-5"
              } ${i === active ? "text-ink" : "text-mute hover:text-ink"}`}
            >
              {/* Довга назва розділу займає щонайбільше два рядки. */}
              {big ? <Rich text={it.title} links={false} /> : <span className="line-clamp-2"><Rich text={it.title} links={false} /></span>}
            </button>
          ))}
          <span aria-hidden className="ruler-ticks" style={{ width: end + 6001 }} />
        </div>
      </div>
      <span aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 h-10 w-0.5 -translate-x-[0.5px] bg-mark" />
    </div>
  );
}
