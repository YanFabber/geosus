"use client";

import { useState } from "react";
import { CarFront, Check, Copy, LocateFixed } from "lucide-react";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import { OccupancyLine } from "@/components/occupancy/OccupancyLine";
import { useOccupancy } from "@/components/occupancy/useOccupancy";
import type { Unidade } from "@/lib/ui/contracts";
import type { DrivingRoute } from "@/lib/geo/driving-routes";
import { appleDirectionsUrl, googleDirections2D } from "@/lib/ui/maps-url";
import { copyText } from "@/lib/ui/share";
import { formatDistance, formatDrivingEstimate, openingLine, sourceLine, UNVERIFIED_NOTE, unitServiceLine, unitTypeLabel } from "@/lib/ui/result-copy";
import { cn } from "@/lib/utils";

interface UnitCardProps {
  index: 1 | 2;
  unidade: Unidade;
  distanciaKm: number;
  distanceOrigin: string;
  showDrivingEstimate: boolean;
  route?: DrivingRoute;
  abertaAgora: boolean;
  agora: Date;
  motivo?: string;
  /** false = não mostrar lotação (unidade fechada ou caso grave). */
  showOccupancy: boolean;
  comoChegarUrl: string;
  highlighted?: boolean;
  onShowOnMap?: () => void;
}

const SECONDARY_BUTTON =
  "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-[1.5px] border-line bg-white px-3 text-base font-medium text-ink";

export function UnitCard(props: UnitCardProps) {
  const { index, unidade, distanciaKm, distanceOrigin, abertaAgora, agora, motivo, highlighted, route } = props;
  const titleId = `unit-${unidade.id}`;
  const distance = route ? route.distanciaMetros / 1000 : distanciaKm;
  const distanceReference = route
    ? `Pelas ruas, ${distanceOrigin}`
    : props.showDrivingEstimate ? `Em linha reta, ${distanceOrigin}` : "Distância de exemplo";
  const drivingEstimate = route
    ? `Cerca de ${Math.max(1, Math.ceil(route.duracaoSegundos / 60))} min de carro`
    : props.showDrivingEstimate ? formatDrivingEstimate(distanciaKm) : null;
  return (
    <article
      aria-labelledby={titleId}
      aria-current={highlighted ? "true" : undefined}
      className={cn(
        "space-y-3 rounded-2xl border bg-card p-4",
        highlighted ? "border-brand ring-2 ring-brand" : "border-divider",
      )}
    >
      <header className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-bold text-brand-fg"
        >
          {index}
        </span>
        <div className="min-w-0">
          <p className="text-small font-semibold text-brand">
            {index === 1 ? "Opção sugerida" : "Outra opção"} · {unitTypeLabel(unidade.tipo)}
          </p>
          <h3 id={titleId} className="text-xl leading-snug font-semibold text-ink">
            <span className="sr-only">Unidade {index}: </span>
            {unidade.nome}
          </h3>
        </div>
      </header>
      <div className="divide-y divide-divider rounded-xl bg-surface px-3">
        <div className="flex items-start gap-3 py-2.5">
          <LocateFixed aria-hidden="true" className="mt-1 size-5 shrink-0 text-brand" />
          <div>
            <p className="text-xl font-bold tabular-nums text-ink">{formatDistance(distance)}</p>
            {Number.isFinite(distance) ? <p className="text-small text-meta">{distanceReference}</p> : null}
          </div>
        </div>
        {drivingEstimate ? (
          <div className="flex items-start gap-3 py-2.5">
            <CarFront aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
            <div>
              <p className="text-base font-semibold tabular-nums text-ink">{drivingEstimate}</p>
              <p className="text-small text-meta">
                {route ? "Estimativa pelas ruas, sem trânsito ao vivo" : "Estimativa em linha reta, sem dados de trânsito"}
              </p>
            </div>
          </div>
        ) : null}
      </div>
      <p className="text-base text-ink">
        {unidade.endereco} · {unidade.bairro}
      </p>
      <div className="border-t border-divider pt-3">
        <h4 className="text-sm font-semibold text-ink">Por que esta unidade?</h4>
        <p className="mt-1 flex items-start gap-2 text-small text-meta">
          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
          <span>{unitServiceLine(unidade)} · {openingLine(unidade, abertaAgora, agora)}</span>
        </p>
        {motivo ? <p className="mt-1.5 pl-6 text-small text-meta">{motivo}</p> : null}
      </div>
      {props.showOccupancy ? <OccupancySection unitId={unidade.id} tipo={unidade.tipo} /> : null}
      <p className="text-small text-meta">{sourceLine(unidade.fonte)}</p>
      {unidade.verificado ? null : <p className="text-small font-medium text-warn">{UNVERIFIED_NOTE}</p>}
      <Actions {...props} />
    </article>
  );
}

function OccupancySection({ unitId, tipo }: { unitId: string; tipo: Unidade["tipo"] }) {
  const { ready, get } = useOccupancy();
  if (!ready) return null;
  return (
    <div className="rounded-xl bg-surface p-3">
      <OccupancyLine occupancy={get(unitId)} tipo={tipo} />
    </div>
  );
}

function Actions({ unidade, comoChegarUrl, onShowOnMap, highlighted }: UnitCardProps) {
  const [copied, setCopied] = useState(false);

  async function onCopy(): Promise<void> {
    const outcome = await copyText(`${unidade.nome}, ${unidade.endereco}, ${unidade.bairro}`, navigator.clipboard);
    setCopied(outcome === "ok");
  }

  return (
    <div className="space-y-2">
      <div role="group" aria-label={`Como chegar a ${unidade.nome}`} className="space-y-2">
        <p className="text-sm font-semibold text-ink">Como chegar</p>
        <div className="grid grid-cols-2 gap-2">
          <PrimaryButton asLink={{ href: googleDirections2D(comoChegarUrl), external: true }} className="px-2 text-center text-base">
            Google Maps<span className="sr-only"> para {unidade.nome}</span>
          </PrimaryButton>
          <a
            href={appleDirectionsUrl(unidade.lat, unidade.lng)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(SECONDARY_BUTTON, "h-full min-h-14 px-2 text-center")}
          >
            Apple Maps<span className="sr-only"> para {unidade.nome}</span>
          </a>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void onCopy()} className={SECONDARY_BUTTON}>
          {copied ? <Check aria-hidden="true" className="size-5" /> : <Copy aria-hidden="true" className="size-5" />}
          {copied ? "Endereço copiado" : "Copiar endereço"}
          <span className="sr-only"> de {unidade.nome}</span>
        </button>
        {onShowOnMap ? (
          // Continua na tela quando ativo (aria-pressed): sumir tiraria o foco de quem usa teclado.
          <button
            type="button"
            onClick={onShowOnMap}
            aria-pressed={highlighted === true}
            className={cn(SECONDARY_BUTTON, highlighted && "border-brand bg-surface font-semibold text-brand")}
          >
            Ver no mapa
            <span className="sr-only"> {unidade.nome}</span>
          </button>
        ) : null}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {copied ? "Endereço copiado" : ""}
      </p>
    </div>
  );
}
