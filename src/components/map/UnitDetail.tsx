"use client";

import { FlaskConical, MapPin, Navigation } from "lucide-react";
import { BottomSheet } from "@/components/result/BottomSheet";
import { OccupancyBadge } from "@/components/occupancy/OccupancyBadge";
import { OccupancyLine } from "@/components/occupancy/OccupancyLine";
import { useOccupancy } from "@/components/occupancy/useOccupancy";
import type { TipoUnidade } from "@/lib/ui/contracts";
import { unitDemand } from "@/lib/ui/manager-demo";
import type { MapUnit } from "@/lib/ui/map-units";
import { directionsUrl } from "@/lib/ui/maps-url";
import { SIMULATION_LABEL } from "@/lib/ui/queue-display";
import { formatDistance, isOpenNow, openingLine } from "@/lib/ui/result-copy";
import { cn } from "@/lib/utils";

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
  const demand = unitDemand(u.id);
  const max = Math.max(...demand.porHora.map((h) => h.pessoas));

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
            {TIPO_LABEL[u.tipo]} · {openingLine(u, isOpenNow(u, agora), agora)} · {formatDistance(unit.distanciaKm)}
          </p>
          <OccupancyBadge occupancy={occupancy} />
        </div>
        <p className="flex items-start gap-1 text-base text-ink">
          <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
          {u.endereco} · {u.bairro}
        </p>
        <OccupancyLine occupancy={occupancy} tipo={u.tipo} />

        <div className="rounded-xl bg-surface p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-ink">Movimento hoje</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-warn-bg px-2 py-0.5 text-small font-medium text-warn">
              <FlaskConical aria-hidden="true" className="size-3.5" />
              {SIMULATION_LABEL}
            </span>
          </div>
          <div aria-hidden="true" className="mt-3 flex h-20 items-end gap-2">
            {demand.porHora.map((h, i) => (
              <span
                key={h.hora}
                className={cn("flex-1 rounded-t-md", i === demand.pico ? "bg-alarm" : "bg-line/50")}
                style={{ height: `${Math.max(8, Math.round((h.pessoas / max) * 100))}%` }}
              />
            ))}
          </div>
          <div aria-hidden="true" className="mt-1 flex gap-2 text-small text-meta">
            {demand.porHora.map((h) => (
              <span key={h.hora} className="flex-1 text-center">{h.hora}</span>
            ))}
          </div>
          <p className="mt-2 text-small text-meta">
            Mais movimento por volta das {demand.porHora[demand.pico].hora}. {demand.orientacoes} pessoas orientadas pelo
            GeoSUS para esta unidade hoje.
          </p>
        </div>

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
