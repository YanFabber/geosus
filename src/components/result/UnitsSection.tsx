"use client";

import { useMemo, useRef, useState } from "react";
import { LoadingState } from "@/components/base/LoadingState";
import { haversineKm } from "@/lib/ui/backend-adapter";
import type { Origem, TriageResultado } from "@/lib/ui/contracts";
import { useOccupancy } from "@/components/occupancy/useOccupancy";
import { CATEGORY_COLOR } from "@/lib/ui/map-units";
import { preferLessCrowded } from "@/lib/ui/occupancy";
import { shouldShowQueue } from "@/lib/ui/queue-display";
import { FallbackNotice, NoUnitsState, UnitsErrorState } from "./ResultStates";
import { UnitDetail } from "@/components/map/UnitDetail";
import { UnitCard } from "./UnitCard";
import type { MapOrigin } from "./UnitMap";
import UnitMapLazy from "./UnitMapLazy";
import { useDrivingRoutes } from "./useDrivingRoutes";
import type { ResultData } from "./useResultData";

interface UnitsSectionProps {
  data: ResultData;
  resultado: TriageResultado;
  origem: Origem;
  origemBusca: Origem;
  tracking: boolean;
  activeId: string | null;
  onActivate: (id: string) => void;
  onRetry: () => void;
}

const LESS_CROWDED_REASON = "Indicada por estar menos cheia agora, mesmo um pouco mais longe";
const NEAREST_REASON = "É a mais próxima, mas informou mais lotação";

export function UnitsSection({ data, onRetry, ...props }: UnitsSectionProps) {
  if (data.status === "loading") {
    return <LoadingState message="Buscando unidades que podem atender você…" />;
  }
  if (data.status === "none") return <NoUnitsState />;
  if (data.status === "needBairro" || data.status === "alarm") return null;
  if (data.status === "error") return <UnitsErrorState onRetry={onRetry} />;
  return <AvailableUnits data={data} {...props} />;
}

type AvailableUnitsProps = Omit<UnitsSectionProps, "data" | "onRetry"> & {
  data: Extract<ResultData, { status: "ok" }>;
};

function AvailableUnits({ data, resultado, origem, origemBusca, tracking, activeId, onActivate }: AvailableUnitsProps) {
  const { units, agora, source } = data;
  const occupancy = useOccupancy();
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
  const current = cards.find((card) => card.unidade.id === activeId)?.unidade.id ?? cards[0].unidade.id;
  const [overview, setOverview] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [fitRevision, setFitRevision] = useState(0);
  const mapRegion = useRef<HTMLElement>(null);

  const pins = useMemo(() => cards.map((card) => ({
    id: card.unidade.id,
    index: card.index,
    lat: card.unidade.lat,
    lng: card.unidade.lng,
    name: card.unidade.nome,
    color: CATEGORY_COLOR[card.unidade.tipo],
  })), [cards]);

  const origin = useMemo<MapOrigin | null>(() => {
    if (origem.tipo === "gps") return { ...origem, label: tracking ? "Você está aqui" : "Última localização" };
    return units.origemMapa
      ? { ...units.origemMapa, tipo: "bairro", label: `Referência: centro de ${origem.bairro}` }
      : null;
  }, [origem, tracking, units.origemMapa]);
  const fitOrigin = origemBusca.tipo === "gps" ? origemBusca : units.origemMapa ?? null;
  const routes = useDrivingRoutes(source === "api" && fitOrigin
    ? {
      origem: { lat: Number(fitOrigin.lat.toFixed(4)), lng: Number(fitOrigin.lng.toFixed(4)) },
      ofertas: pins.map(({ id }) => id),
    }
    : null);

  const exampleDistance = source === "mock" && origem.tipo !== "gps";
  const distanceOrigin = origem.tipo === "bairro" ? `do centro de ${origem.bairro}` : "da sua localização";

  const detail = cards.find((card) => card.unidade.id === detailId) ?? null;

  function selectUnit(id: string) {
    onActivate(id);
    setOverview(false);
    setFitRevision((revision) => revision + 1);
  }

  function revealUnit(id: string) {
    selectUnit(id);
    mapRegion.current?.focus();
  }

  return (
    <>
      {units.fallback ? <FallbackNotice text={units.fallback} /> : null}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
        <section ref={mapRegion} aria-label="Mapa das unidades" tabIndex={-1} className="min-w-0 scroll-mt-4 rounded-[var(--radius)]">
          <UnitMapLazy
            pins={pins}
            origin={origin}
            fitOrigin={fitOrigin}
            activeId={current}
            onPinClick={(id) => {
              selectUnit(id);
              setDetailId(id);
            }}
            overview={overview}
            fitRevision={fitRevision}
            onOverviewChange={setOverview}
          />
        </section>
        <section aria-labelledby="units-title" className="min-w-0 space-y-3">
          <h2 id="units-title" className="text-xl font-semibold text-ink">
            Para onde ir
          </h2>
          {cards.map((card) => {
            const showQueue = shouldShowQueue({
              abertaAgora: card.abertaAgora,
              urgencia: resultado.urgencia,
              servico: resultado.servico,
            });
            return (
              <UnitCard
                key={card.unidade.id}
                {...card}
                distanciaKm={origem.tipo === "gps" ? haversineKm(origem, card.unidade) : card.distanciaKm}
                agora={agora}
                distanceOrigin={distanceOrigin}
                showDrivingEstimate={!exampleDistance}
                route={routes.find(({ ofertaId }) => ofertaId === card.unidade.id)}
                showOccupancy={showQueue}
                highlighted={card.unidade.id === current}
                onShowOnMap={() => revealUnit(card.unidade.id)}
              />
            );
          })}
        </section>
      </div>
      <UnitDetail
        unit={detail ? { unidade: detail.unidade, distanciaKm: origem.tipo === "gps" ? haversineKm(origem, detail.unidade) : detail.distanciaKm } : null}
        onClose={() => setDetailId(null)}
      />
    </>
  );
}
