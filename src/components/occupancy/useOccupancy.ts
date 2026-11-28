"use client";

import { useCallback, useSyncExternalStore } from "react";
import { type SourcedOccupancy, sourcedOccupancyOf } from "@/lib/ui/lotacao-fontes";
import { browserOccupancyStore, type Lotacao, OCCUPANCY_STORAGE_KEY, saveOccupancy } from "@/lib/ui/occupancy";

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function snapshot(): string {
  return browserOccupancyStore()?.getItem(OCCUPANCY_STORAGE_KEY) ?? "";
}

/** Lotação das unidades neste aparelho. `ready` é false no servidor e na hidratação. */
export function useOccupancy() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);

  const get = useCallback(
    (unitId: string): SourcedOccupancy | null =>
      raw === null ? null : sourcedOccupancyOf(unitId, browserOccupancyStore(), Date.now()),
    [raw],
  );

  const report = useCallback((unitId: string, nivel: Lotacao) => {
    saveOccupancy(browserOccupancyStore(), unitId, nivel, Date.now());
    listeners.forEach((l) => l());
  }, []);

  return { ready: raw !== null, get, report };
}
