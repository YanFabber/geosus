import type { Occupancy } from "@/lib/ui/occupancy";
import { cn } from "@/lib/utils";

const STYLE: Record<Occupancy["nivel"], { label: string; className: string }> = {
  tranquilo: { label: "Tranquila", className: "text-ok" },
  moderado: { label: "Normal", className: "text-warn" },
  lotado: { label: "Lotada", className: "text-alarm" },
};

/** Etiqueta curta da lotação ("Tranquila", "Normal", "Lotada") com ponto pulsante. Sem informação recente, não aparece. */
export function OccupancyBadge({ occupancy }: { occupancy: Occupancy | null }) {
  if (!occupancy) return null;
  const { label, className } = STYLE[occupancy.nivel];
  return (
    <span className={cn("gs-pill", className)}>
      <span aria-hidden="true" className="gs-dot" />
      {label}
    </span>
  );
}
