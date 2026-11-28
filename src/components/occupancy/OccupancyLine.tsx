import { FlaskConical } from "lucide-react";
import { type Occupancy, occupancyLine } from "@/lib/ui/occupancy";
import { SIMULATION_LABEL } from "@/lib/ui/queue-display";
import { cn } from "@/lib/utils";

const DOT: Record<Occupancy["nivel"], string> = {
  tranquilo: "bg-ok",
  moderado: "bg-warn",
  lotado: "bg-alarm",
};

/** Linha de lotação informada pela unidade; dado simulado sempre leva a etiqueta "Simulação". */
export function OccupancyLine({ occupancy }: { occupancy: Occupancy | null }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-ink">
      <span
        aria-hidden="true"
        className={cn("size-2.5 shrink-0 rounded-full", occupancy ? DOT[occupancy.nivel] : "bg-divider")}
      />
      <span className="min-w-0 flex-1">{occupancyLine(occupancy)}</span>
      {occupancy?.simulacao ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-warn-bg px-2 py-0.5 text-small font-medium text-warn">
          <FlaskConical aria-hidden="true" className="size-3.5" />
          {SIMULATION_LABEL}
        </span>
      ) : null}
    </span>
  );
}
