"use client";

import { MapPin, Navigation } from "lucide-react";
import { BottomSheet } from "@/components/result/BottomSheet";
import { OccupancyBadge } from "@/components/occupancy/OccupancyBadge";
import { MovementToday } from "@/components/occupancy/MovementToday";
import { OccupancyLine } from "@/components/occupancy/OccupancyLine";
import { useOccupancy } from "@/components/occupancy/useOccupancy";
import type { TipoUnidade } from "@/lib/ui/contracts";
import type { MapUnit } from "@/lib/ui/map-units";
import { directionsUrl } from "@/lib/ui/maps-url";
import { formatDistance, isOpenNow, openingLine } from "@/lib/ui/result-copy";

const TIPO_LABEL: Record<TipoUnidade, string> = { usf: "USF", upa: "UPA", hospital: "Hospital" };

/** Ficha da unidade aberta ao tocar no pino: imagem, situação agora e movimento do dia. */
export function UnitDetail({ unit, onClose }: { unit: MapUnit | null; onClose: () => void }) {
  return (
    <BottomSheet open={unit !== null} onOpenChange={(open) => (open ? undefined : onClose())} title={unit?.unidade.nome ?? ""}>
      {unit ? <UnitDetailBody unit={unit} /> : null}
    </BottomSheet>
  );
}

function UnitDetailBody({ unit }: { unit: MapUnit }) {
  const u = unit.unidade;
  const occupancy = useOccupancy().get(u.id);
  const agora = new Date();

  return (
    <>
      <div className="relative overflow-hidden rounded-xl">
        {/* Ilustração por tipo de unidade: ainda não há foto real de cada uma. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/posters/${u.tipo}.svg`} alt="" className="h-36 w-full object-cover" />
        <span className="absolute bottom-2 left-3 rounded-full bg-card/90 px-2 py-0.5 text-small font-medium text-ink">
          Imagem ilustrativa
        </span>
      </div>
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 text-small text-meta">
            {TIPO_LABEL[u.tipo]} · {openingLine(u, isOpenNow(u, agora), agora)}
            {Number.isFinite(unit.distanciaKm) ? ` · ${formatDistance(unit.distanciaKm)}` : ""}
          </p>
          <OccupancyBadge occupancy={occupancy} />
        </div>
        <p className="flex items-start gap-1 text-base text-ink">
          <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
          {u.endereco} · {u.bairro}
        </p>
        <OccupancyLine occupancy={occupancy} tipo={u.tipo} />

        <MovementToday unitId={u.id} tipo={u.tipo} />

        <a
          href={directionsUrl(u.lat, u.lng)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-semibold text-brand-fg"
        >
          <Navigation aria-hidden="true" className="size-4" />
          Abrir rota
        </a>
      </div>
    </>
  );
}
