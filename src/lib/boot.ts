/**
 * Обраний репозиторій записано в адресі після #, сервер його не бачить.
 * Цей скрипт виконується до першого кадру й одразу ставить шкалу та панель на місце.
 * Стиль прибирає RulerPicker, коли сам стає на цю секцію.
 */
export const BOOT_ID = "ruler-boot";

export function bootScript(slugs: string[], home = "/") {
  const run = (list: string[], id: string, root: string) => {
    if (location.pathname !== root) return;
    let slug = "";
    try {
      slug = decodeURIComponent(location.hash.slice(1));
    } catch {}
    const i = list.indexOf(slug);
    if (i < 1) return;
    const [tab, panel] = [`#tab-${CSS.escape(slug)}`, `#panel-${CSS.escape(slug)}`];
    const style = document.createElement("style");
    style.id = id;
    style.textContent =
      `.ruler-track{transform:translate3d(${-150 * i}px,0,0)!important}` +
      `.ruler-track>[role=tab]:not(${tab}){color:var(--mute)!important;--mark:var(--mute)!important;font-weight:500!important}` +
      `.ruler-track>${tab}{color:var(--ink)!important}` +
      `.stage>div:not(${panel}){opacity:0!important;visibility:hidden!important}` +
      `.stage>${panel}{opacity:1!important;visibility:visible!important;transform:none!important}`;
    document.head.append(style);
  };
  const json = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
  return `(${run.toString()})(${json(slugs)},${json(BOOT_ID)},${json(home)})`;
}

/**
 * Safari до 15.4 (ранні iOS 15) не має .at(), а ним користується сам рантайм Next.
 * Власні поліфіли Next вантажить лише браузерам без модулів, тому ставимо цей рядком до скриптів.
 */
export const polyfillScript =
  "[Array,String].forEach(function(C){var p=C.prototype;p.at||Object.defineProperty(p,'at',{configurable:true,writable:true," +
  "value:function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return i<0||i>=this.length?undefined:this[i]}})})";
