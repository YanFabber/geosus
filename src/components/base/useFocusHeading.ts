"use client";

import { type RefObject, useEffect, useRef } from "react";

/** Leva o foco ao título ao montar a tela (leitor de tela anuncia a nova página). O h1 precisa de tabIndex={-1}. */
export function useFocusHeading<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return ref;
}
