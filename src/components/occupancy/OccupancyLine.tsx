import { FlaskConical } from "lucide-react";
import type { TipoUnidade } from "@/lib/ui/contracts";
import { type SourcedOccupancy, sourcedOccupancyLine } from "@/lib/ui/lotacao-fontes";
import { careTimeLine, type Occupancy } from "@/lib/ui/occupancy";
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
 * Lotação da fonte mais confiável (secretaria, equipe ou presença) e, com `tipo`, o tempo estimado de atendimento.
 * Dado simulado sempre leva a etiqueta "Simulação".
 */
export function OccupancyLine({ occupancy, tipo }: { occupancy: SourcedOccupancy | null; tipo?: TipoUnidade }) {
  return (
    <span className="block space-y-1 text-base text-ink">
      <span className="flex items-start gap-2">
        <span
          aria-hidden="true"
          className={cn("mt-2 size-2.5 shrink-0 rounded-full", occupancy ? DOT[occupancy.nivel] : "bg-divider")}
        />
        <span className="min-w-0">
          <span className="block">{sourcedOccupancyLine(occupancy)}</span>
          {occupancy && tipo ? <span className="block">{careTimeLine(occupancy.nivel, tipo)}</span> : null}
        </span>
      </span>
      {occupancy && (occupancy.simulacao || tipo) ? <SimulationTag /> : null}
    </span>
  );
}
