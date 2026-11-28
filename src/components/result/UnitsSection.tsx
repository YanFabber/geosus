"use client";

import { LoadingState } from "@/components/base/LoadingState";
import type { Origem, TriageResultado } from "@/lib/ui/contracts";
import { useOccupancy } from "@/components/occupancy/useOccupancy";
import { preferLessCrowded } from "@/lib/ui/occupancy";
import { shouldShowQueue } from "@/lib/ui/queue-display";
import { FallbackNotice, NoUnitsState, UnitsErrorState } from "./ResultStates";
import { UnitCard } from "./UnitCard";
import UnitMapLazy from "./UnitMapLazy";
import type { ResultData } from "./useResultData";

interface UnitsSectionProps {
  data: ResultData;
  resultado: TriageResultado;
  origem: Origem;
  activeId: string | null;
  onActivate: (id: string) => void;
  onRetry: () => void;
}

const LESS_CROWDED_REASON = "Indicada por estar menos cheia agora, mesmo um pouco mais longe";
const NEAREST_REASON = "É a mais próxima, mas informou mais lotação";

export function UnitsSection({ data, resultado, origem, activeId, onActivate, onRetry }: UnitsSectionProps) {
  const occupancy = useOccupancy();
  if (data.status === "loading") {
    return <LoadingState message="Procurando a unidade aberta mais perto…" />;
  }
  if (data.status === "none") return <NoUnitsState />;
  if (data.status === "needBairro" || data.status === "alarm") return null; // ResultView trata
  if (data.status === "error") return <UnitsErrorState onRetry={onRetry} />;

  const { units, agora } = data;
  // Caso grave não entra aqui: a unidade mais próxima fica sempre em primeiro.
  const mayReorder = shouldShowQueue({ abertaAgora: true, urgencia: resultado.urgencia, servico: resultado.servico });
  const ranked = mayReorder
    ? preferLessCrowded(data.cards, (id) => occupancy.get(id)?.nivel ?? null)
    : { cards: data.cards, promovida: null };
  const cards = ranked.cards.map((c, i) => ({
    ...c,
    index: (i + 1) as 1 | 2,
    motivo: ranked.promovida === null ? c.motivo : c.unidade.id === ranked.promovida ? LESS_CROWDED_REASON : NEAREST_REASON,
  }));
  const current = activeId ?? cards[0].unidade.id;
  const pins = cards.map((c) => ({
    id: c.unidade.id,
    index: c.index,
    lat: c.unidade.lat,
    lng: c.unidade.lng,
    name: c.unidade.nome,
  }));
  const gps = origem.tipo === "gps" ? { lat: origem.lat, lng: origem.lng } : null;

  return (
    <>
      {units.fallback ? <FallbackNotice text={units.fallback} /> : null}
      <section aria-labelledby="units-title" className="space-y-4">
        <h2 id="units-title" className="text-xl font-semibold text-ink">
          {cards.length > 1 ? "Unidades perto de você" : "Unidade perto de você"}
        </h2>
        {cards.map((card, position) => {
          const showQueue = shouldShowQueue({
            abertaAgora: card.abertaAgora,
            urgencia: resultado.urgencia,
            servico: resultado.servico,
          });
          // O mapa vem depois do 1º cartão: em 390px a unidade indicada aparece sem rolar (ok do humano, 28/11).
          return (
            <div key={card.unidade.id} className="space-y-4">
              <UnitCard
                {...card}
                agora={agora}
                showOccupancy={showQueue}
                highlighted={cards.length > 1 && card.unidade.id === current}
                onShowOnMap={cards.length > 1 ? () => onActivate(card.unidade.id) : undefined}
              />
              {position === 0 ? (
                <UnitMapLazy pins={pins} origin={gps} activeId={current} onPinClick={onActivate} />
              ) : null}
            </div>
          );
        })}
      </section>
    </>
  );
}
