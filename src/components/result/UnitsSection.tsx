"use client";

import { LoadingState } from "@/components/base/LoadingState";
import type { Origem, TriageResultado } from "@/lib/ui/contracts";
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
  onChangeOrigin: () => void;
}

export function UnitsSection({ data, resultado, origem, activeId, onActivate, onRetry, onChangeOrigin }: UnitsSectionProps) {
  return (
    <div className="space-y-4">
      <OriginLine origem={origem} onChange={onChangeOrigin} />
      <UnitsBody
        data={data}
        resultado={resultado}
        origem={origem}
        activeId={activeId}
        onActivate={onActivate}
        onRetry={onRetry}
      />
    </div>
  );
}

function OriginLine({ origem, onChange }: { origem: Origem; onChange: () => void }) {
  const place = origem.tipo === "gps" ? "sua localização" : origem.bairro;
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-base text-ink">
      Perto de: {place}
      <button type="button" onClick={onChange} className="min-h-12 px-1 font-medium text-brand underline underline-offset-2">
        Trocar
      </button>
    </p>
  );
}

function UnitsBody({ data, resultado, origem, activeId, onActivate, onRetry }: Omit<UnitsSectionProps, "onChangeOrigin">) {
  if (data.status === "loading") {
    return <LoadingState message="Procurando a unidade aberta mais perto…" />;
  }
  if (data.status === "none") return <NoUnitsState />;
  if (data.status === "error") return <UnitsErrorState onRetry={onRetry} />;

  const { cards, units, agora, queues, queuesLoaded } = data;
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
      <UnitMapLazy pins={pins} origin={gps} activeId={current} onPinClick={onActivate} />
      <section aria-labelledby="units-title" className="space-y-4">
        <h2 id="units-title" className="text-xl font-semibold text-ink">
          {cards.length > 1 ? "Unidades perto de você" : "Unidade perto de você"}
        </h2>
        {cards.map((card) => {
          const showQueue = shouldShowQueue({
            abertaAgora: card.abertaAgora,
            urgencia: resultado.urgencia,
            servico: resultado.servico,
          });
          const queue = showQueue ? (queues[card.unidade.id] ?? null) : null;
          return (
            <UnitCard
              key={card.unidade.id}
              {...card}
              agora={agora}
              queue={queue}
              queuePending={showQueue && !queuesLoaded}
              highlighted={cards.length > 1 && card.unidade.id === current}
              onShowOnMap={cards.length > 1 ? () => onActivate(card.unidade.id) : undefined}
            />
          );
        })}
      </section>
    </>
  );
}
