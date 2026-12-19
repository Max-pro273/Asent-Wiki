"use client";

import { useLayoutEffect } from "react";
import { restoreTheme } from "@/lib/theme";

/** Скрипти, що виконуються до першого кадру. На клієнті лишаються простим текстом, інакше React попереджає про зайвий тег. */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** На сторінці 404 React перебудовує документ і губить атрибут теми, тому ставимо його ще раз до кадру. */
export function ThemeScript() {
  useLayoutEffect(restoreTheme, []);
  return <InlineScript html={`(${restoreTheme.toString()})()`} />;
}
