"use client";

import { useEffect } from "react";

/**
 * Окрема адреса поста існує для прев'ю в месенджерах. Адреса лишається такою, як є, щоб скопійоване посилання
 * знову давало прев'ю цього поста; сторінка лише одразу стає на потрібний пост.
 */
export function PostJump({ id }: { id: string }) {
  useEffect(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [id]);
  return null;
}
