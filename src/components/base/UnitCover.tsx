import { Ambulance, HeartPulse, Hospital, type LucideIcon } from "lucide-react";
import type { TipoUnidade } from "@/lib/ui/contracts";
import { CATEGORY_COLOR } from "@/lib/ui/map-units";
import { cn } from "@/lib/utils";

const COVER: Record<TipoUnidade, { titulo: string; subtitulo: string; Icon: LucideIcon }> = {
  usf: { titulo: "USF", subtitulo: "Posto de saúde da família", Icon: HeartPulse },
  upa: { titulo: "UPA", subtitulo: "Pronto atendimento 24h", Icon: Ambulance },
  hospital: { titulo: "Hospital", subtitulo: "Urgência e internação", Icon: Hospital },
};

/** Capa da unidade: faixa na cor da categoria com um ícone de saúde. Não é foto da unidade. */
export function UnitCover({ tipo, className }: { tipo: TipoUnidade; className?: string }) {
  const { titulo, subtitulo, Icon } = COVER[tipo];
  const color = CATEGORY_COLOR[tipo];
  return (
    <div
      aria-hidden="true"
      className={cn("gs-cover flex items-center justify-between gap-3 px-4", className)}
      style={{ ["--cover" as string]: color, color }}
    >
      <span>
        <span className="block text-2xl leading-tight font-bold">{titulo}</span>
        <span className="block text-small font-medium">{subtitulo}</span>
      </span>
      <Icon className="size-11 shrink-0 opacity-80" strokeWidth={1.5} />
    </div>
  );
}
