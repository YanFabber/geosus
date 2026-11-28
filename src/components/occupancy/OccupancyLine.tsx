import { FlaskConical } from "lucide-react";
import type { TipoUnidade } from "@/lib/ui/contracts";
import { careTimeLine, type Occupancy, occupancyLine } from "@/lib/ui/occupancy";
import { SIMULATION_LABEL } from "@/lib/ui/queue-display";
import { cn } from "@/lib/utils";

const DOT: Record<Occupancy["nivel"], string> = {
  tranquilo: "bg-ok",
  moderado: "bg-warn",
  lotado: "bg-alarm",
};

function SimulationTag() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-warn-bg px-2 py-0.5 text-small font-medium text-warn">
      <FlaskConical aria-hidden="true" className="size-3.5" />
      {SIMULATION_LABEL}
    </span>
  );
}

/**
 * Lotação informada pela unidade e, com `tipo`, o tempo estimado de atendimento.
 * Dado simulado sempre leva a etiqueta "Simulação".
 */
export function OccupancyLine({ occupancy, tipo }: { occupancy: Occupancy | null; tipo?: TipoUnidade }) {
  return (
    <span className="block space-y-1">
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-ink">
        <span
          aria-hidden="true"
          className={cn("size-2.5 shrink-0 rounded-full", occupancy ? DOT[occupancy.nivel] : "bg-divider")}
        />
        <span className="min-w-0 flex-1">{occupancyLine(occupancy)}</span>
        {occupancy?.simulacao ? <SimulationTag /> : null}
      </span>
      {occupancy && tipo ? (
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 pl-[1.125rem] text-base text-ink">
          <span className="min-w-0 flex-1">{careTimeLine(occupancy.nivel, tipo)}</span>
          <SimulationTag />
        </span>
      ) : null}
    </span>
  );
}
