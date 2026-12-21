import Link from "next/link";
import { isValidElement } from "react";
import { Rich } from "@posticum/markup/react";
import { ThemeToggle } from "./theme-toggle";

/**
 * Куди веде «назад»: адреса (href), дія на цій самій сторінці (onClick, наприклад повернутись до списку в редакторі)
 * або готовий елемент, якщо адресу знає лише браузер (як у формі заявки).
 */
type Back = { label: string; href?: string; onClick?: () => void; disabled?: boolean } | React.ReactElement;

type Props = {
  /** Із кнопкою «назад» хедер лишається на екрані під час читання. */
  back?: Back;
  /** Кнопки дій сторінки праворуч, перед перемикачем теми. */
  actions?: React.ReactNode;
  /** Ширина вмісту сторінки, щоб краї збігалися. */
  className?: string;
};

const Arrow = () => (
  <svg viewBox="0 0 20 20" aria-hidden>
    <path d="M16 10H4.5M9.5 4.5 4 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export function SiteHeader({ back, actions, className = "max-w-5xl" }: Props) {
  let start: React.ReactNode = <span />;
  if (isValidElement(back)) start = back;
  else if (back) {
    const inner = (
      <>
        <Arrow />
        <span className="truncate"><Rich text={back.label} links={false} /></span>
      </>
    );
    start = back.href ? (
      <Link href={back.href} className="back">{inner}</Link>
    ) : (
      <button type="button" className="back" onClick={back.onClick} disabled={back.disabled}>{inner}</button>
    );
  }
  return (
    <div className="site-header" data-sticky={back ? "" : undefined} style={{ viewTransitionName: "site-header" }}>
      <div className={`mx-auto flex h-14 items-center justify-between gap-4 px-5 sm:px-10 ${className}`}>
        {start}
        <div className="site-actions">
          {actions}
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

export { Arrow as BackArrow };
