import { FlaskConical } from "lucide-react";
import type { TipoUnidade } from "@/lib/ui/contracts";
import { averageStayMin, unitDemand } from "@/lib/ui/manager-demo";
import { durationLabel } from "@/lib/ui/occupancy";
import { SIMULATION_LABEL } from "@/lib/ui/queue-display";
import { cn } from "@/lib/utils";

/** Movimento do dia e tempo médio de permanência de uma unidade. Números simulados, sempre com a etiqueta. */
export function MovementToday({ unitId, tipo }: { unitId: string; tipo: TipoUnidade }) {
  const demand = unitDemand(unitId);
  const max = Math.max(...demand.porHora.map((h) => h.pessoas));

  return (
    <div className="rounded-xl bg-surface p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-ink">Movimento hoje</h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-warn-bg px-2 py-0.5 text-small font-medium text-warn">
          <FlaskConical aria-hidden="true" className="size-3.5" />
          {SIMULATION_LABEL}
        </span>
      </div>
      <p className="mt-2 text-base text-ink">
        Tempo médio de permanência: <strong>cerca de {durationLabel(averageStayMin(unitId, tipo))}</strong>
        <span className="block text-small text-meta">Da chegada à saída, em média, hoje.</span>
      </p>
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
  );
}
