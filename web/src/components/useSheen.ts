"use client";

import { useCallback } from "react";

/** Feeds the pointer position into .sheen so glass catches light where you look. */
export function useSheen() {
  return useCallback((e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, []);
}
