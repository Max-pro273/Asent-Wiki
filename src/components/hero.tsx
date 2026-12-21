import Link from "next/link";
import { Rich } from "@posticum/markup/react";
import { Avatar } from "./avatar";
import { site } from "@/site.config";

const internal = (href: string) => href.startsWith("/") && !href.startsWith("//");

/** Шапка головної: логотип, назва, підзаголовок, опис і кнопки з site.config.ts. */
export function Hero() {
  const links = site.links.filter((l) => l.href);
  return (
    <header className="hero">
      <div className="hero-text">
        <Avatar />
        <h1 className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">
          <Rich text={site.name} />
        </h1>
        {site.tagline && (
          <p className="mt-2 text-lg text-mute">
            <Rich text={site.tagline} />
          </p>
        )}
        {site.about.length > 0 && (
          <div className="mt-6 max-w-2xl space-y-2 text-lg leading-normal text-pretty">
            {site.about.map((t) => (
              <p className="font-light" key={t}>
                <Rich text={t} />
              </p>
            ))}
          </div>
        )}
        {links.length > 0 && (
          <ul className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {links.map((l, i) => {
              const cls = i === 0 ? "btn" : "btn btn-ghost";
              const label = <Rich text={l.label} links={false} />;
              return (
                <li key={l.label}>
                  {internal(l.href) ? (
                    <Link href={l.href} className={cls}>{label}</Link>
                  ) : (
                    <a href={l.href} className={cls} target="_blank" rel="noopener noreferrer">{label}</a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </header>
  );
}
