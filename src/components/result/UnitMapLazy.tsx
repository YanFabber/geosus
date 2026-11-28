"use client";

import dynamic from "next/dynamic";
import type { UnitMapProps } from "./UnitMap";

function MapPlaceholder() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="result-map-viewport flex items-center justify-center rounded-[var(--radius)] border border-divider bg-card text-small text-meta"
    >
      Carregando o mapa…
    </div>
  );
}

// Leaflet usa `window`; `ssr: false` só é permitido em Client Component (docs/ux-plan.md, seção 0).
const UnitMapDynamic = dynamic(() => import("./UnitMap"), {
  ssr: false,
  loading: MapPlaceholder,
});

export default function UnitMapLazy(props: UnitMapProps) {
  return <UnitMapDynamic {...props} />;
}
