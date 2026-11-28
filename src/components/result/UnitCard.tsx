"use client";

import { useState } from "react";
import { Check, Copy, FlaskConical, Navigation } from "lucide-react";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import { OccupancyBadge } from "@/components/occupancy/OccupancyBadge";
import { UnitCover } from "@/components/base/UnitCover";
import { MovementToday } from "@/components/occupancy/MovementToday";
import { OccupancyLine } from "@/components/occupancy/OccupancyLine";
import { useOccupancy } from "@/components/occupancy/useOccupancy";
import type { Unidade } from "@/lib/ui/contracts";
import type { DrivingRoute } from "@/lib/geo/driving-routes";
import { appleDirectionsUrl, googleDirections2D } from "@/lib/ui/maps-url";
import { careTimeShort } from "@/lib/ui/occupancy";
import { SIMULATION_LABEL } from "@/lib/ui/queue-display";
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
  "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-[1.5px] border-line bg-card px-3 text-base font-medium text-ink";

/** Cartão da unidade em "Para onde ir": a sugerida vem em destaque; as outras, em linha compacta. */
export function UnitCard(props: UnitCardProps) {
  const { index, unidade, distanciaKm, distanceOrigin, abertaAgora, agora, motivo, highlighted, route } = props;
  const { ready, get } = useOccupancy();
  const occupancy = props.showOccupancy && ready ? get(unidade.id) : null;
  const titleId = `unit-${unidade.id}`;
  const distance = route ? route.distanciaMetros / 1000 : distanciaKm;
  const distanceReference = route
    ? `Pelas ruas, ${distanceOrigin}`
    : props.showDrivingEstimate ? `Em linha reta, ${distanceOrigin}` : "Distância de exemplo";
  const drivingEstimate = route
    ? `Cerca de ${Math.max(1, Math.ceil(route.duracaoSegundos / 60))} min de carro`
    : props.showDrivingEstimate ? formatDrivingEstimate(distanciaKm) : null;
  const opening = openingLine(unidade, abertaAgora, agora);

  if (index !== 1) {
    return (
      <article
        aria-labelledby={titleId}
        aria-current={highlighted ? "true" : undefined}
        className={cn("overflow-hidden rounded-2xl border bg-card", highlighted ? "border-brand ring-2 ring-brand" : "border-divider")}
      >
        <UnitCover tipo={unidade.tipo} className="h-20" />
        <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="gs-label text-meta">Outra opção · {unitTypeLabel(unidade.tipo)}</p>
            <h3 id={titleId} className="text-lg leading-snug font-semibold text-ink">{unidade.nome}</h3>
            <p className="text-small text-meta">
              {opening} · {formatDistance(distance)}
              {occupancy ? ` · ${careTimeShort(occupancy.nivel, unidade.tipo)}` : ""}
            </p>
          </div>
          <OccupancyBadge occupancy={occupancy} />
        </div>
        {motivo ? <p className="mt-2 text-small text-meta">{motivo}</p> : null}
        {occupancy ? <SimulationNote /> : null}
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={googleDirections2D(props.comoChegarUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className={SECONDARY_BUTTON}
          >
            <Navigation aria-hidden="true" className="size-4" />
            Abrir rota<span className="sr-only"> para {unidade.nome}</span>
          </a>
          {props.onShowOnMap ? (
            <button
              type="button"
              onClick={props.onShowOnMap}
              aria-pressed={highlighted === true}
              className={cn(SECONDARY_BUTTON, highlighted && "border-brand bg-surface font-semibold text-brand")}
            >
              Ver no mapa<span className="sr-only"> {unidade.nome}</span>
            </button>
          ) : null}
        </div>
        </div>
      </article>
    );
  }

  return (
    <article
      aria-labelledby={titleId}
      aria-current={highlighted ? "true" : undefined}
      className="gs-glow overflow-hidden rounded-2xl border border-brand bg-card"
    >
      <UnitCover tipo={unidade.tipo} className="h-24" />
      <div className="space-y-3 p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="gs-label text-brand">Opção sugerida · {unitTypeLabel(unidade.tipo)}</p>
          <h3 id={titleId} className="text-xl leading-snug font-semibold text-ink">{unidade.nome}</h3>
          <p className="text-small text-meta">{opening}</p>
        </div>
        <OccupancyBadge occupancy={occupancy} />
      </header>
      <dl className="grid grid-cols-3 gap-2">
        {[
          { label: "Distância", value: Number.isFinite(distance) ? formatDistance(distance) : null, brand: false },
          { label: "De carro", value: drivingEstimate ? drivingEstimate.replace(/^Cerca de /i, "~").replace(/ de carro$/i, "") : null, brand: false },
          { label: "Atendimento", value: occupancy ? careTimeShort(occupancy.nivel, unidade.tipo).replace("espera ", "") : null, brand: true },
        ].flatMap((k) =>
          k.value
            ? [
                <div key={k.label} className="rounded-lg border border-divider bg-surface px-2 py-1.5">
                  <dd className={cn("font-mono text-base font-bold", k.brand ? "text-brand" : "text-ink")}>{k.value}</dd>
                  <dt className="gs-label text-meta">{k.label}</dt>
                </div>,
              ]
            : [],
        )}
      </dl>
      {Number.isFinite(distance) ? (
        <p className="text-small text-meta">
          {distanceReference}
          {drivingEstimate ? (route ? ", sem trânsito ao vivo" : ", sem dados de trânsito") : ""}
        </p>
      ) : null}
      <p className="text-base text-ink">
        {unidade.endereco} · {unidade.bairro}
      </p>
      {props.showOccupancy && ready ? (
        <div className="rounded-xl bg-surface p-3">
          <OccupancyLine occupancy={occupancy} tipo={unidade.tipo} />
        </div>
      ) : null}
      {props.showOccupancy ? <MovementToday unitId={unidade.id} tipo={unidade.tipo} /> : null}
      <p className="flex items-start gap-2 text-small text-meta">
        <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ok" />
        <span>
          {unitServiceLine(unidade)}
          {motivo ? `. ${motivo}` : ""}
        </span>
      </p>
      {unidade.verificado ? null : <p className="text-small font-medium text-warn">{UNVERIFIED_NOTE}</p>}
      <Actions {...props} />
      <p className="text-small text-meta">{sourceLine(unidade.fonte)}</p>
      </div>
    </article>
  );
}

function SimulationNote() {
  return (
    <p className="mt-2 gs-pill text-warn">
      <FlaskConical aria-hidden="true" className="size-3.5" />
      {SIMULATION_LABEL}
    </p>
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
      <PrimaryButton asLink={{ href: googleDirections2D(comoChegarUrl), external: true }} className="w-full text-center">
        Abrir rota<span className="sr-only"> para {unidade.nome} no Google Maps</span>
      </PrimaryButton>
      <div className="flex flex-wrap gap-2">
        <a href={appleDirectionsUrl(unidade.lat, unidade.lng)} target="_blank" rel="noopener noreferrer" className={SECONDARY_BUTTON}>
          Apple Maps<span className="sr-only"> para {unidade.nome}</span>
        </a>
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
