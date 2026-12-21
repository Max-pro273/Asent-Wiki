import { ViewTransition } from "react";

const types = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" };

/**
 * Вміст сторінки, що зсувається під час переходу: вперед (углиб сайту) вліво, назад вправо.
 * Тип задає посилання (transitionTypes). Кнопки «назад» браузера переходи не анімують.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={types} exit={types} default="none">
      {children}
    </ViewTransition>
  );
}
