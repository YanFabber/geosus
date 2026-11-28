import type { Occupancy } from "@/lib/ui/occupancy";
import { cn } from "@/lib/utils";

const STYLE: Record<Occupancy["nivel"], { label: string; className: string }> = {
  tranquilo: { label: "Tranquila", className: "bg-ok-bg text-ok" },
  moderado: { label: "Normal", className: "bg-warn-bg text-warn" },
  lotado: { label: "Lotada", className: "bg-alarm-bg text-alarm dark:text-[#ff9b91]" },
};

/** Selo curto da lotação da unidade ("Tranquila", "Normal", "Lotada"). Sem informação recente, não aparece. */
export function OccupancyBadge({ occupancy }: { occupancy: Occupancy | null }) {
  if (!occupancy) return null;
  const { label, className } = STYLE[occupancy.nivel];
  return (
    <span className={cn("shrink-0 rounded-full px-3 py-1 text-small font-semibold", className)}>{label}</span>
  );
}
