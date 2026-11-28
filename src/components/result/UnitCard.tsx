"use client";

import { useState } from "react";
import { Check, Copy, MapPin } from "lucide-react";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import { OccupancyLine } from "@/components/occupancy/OccupancyLine";
import { useOccupancy } from "@/components/occupancy/useOccupancy";
import type { Unidade } from "@/lib/ui/contracts";
import { copyText } from "@/lib/ui/share";
import { formatDistance, sourceLine, UNVERIFIED_NOTE, unitKindLine } from "@/lib/ui/result-copy";
import { cn } from "@/lib/utils";

interface UnitCardProps {
  index: 1 | 2;
  unidade: Unidade;
  distanciaKm: number;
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
  const { index, unidade, distanciaKm, abertaAgora, agora, motivo, highlighted } = props;
  const titleId = `unit-${unidade.id}`;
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
        <div>
          <p className="text-small font-medium text-meta">{unitKindLine(unidade, abertaAgora, agora)}</p>
          <h3 id={titleId} className="text-lg leading-snug font-semibold text-ink">
            <span className="sr-only">Unidade {index}: </span>
            {unidade.nome}
          </h3>
        </div>
      </header>
      <div className="space-y-1">
        <p className="text-base text-ink">
          {unidade.endereco} · {unidade.bairro}
        </p>
        <p className="text-base font-medium text-ink">{formatDistance(distanciaKm)}</p>
        {motivo ? <p className="text-small text-meta">{motivo}</p> : null}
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
      <PrimaryButton asLink={{ href: comoChegarUrl, external: true }}>
        <MapPin aria-hidden="true" className="size-5" />
        Como chegar
        <span className="sr-only"> a {unidade.nome} (abre o Google Maps)</span>
      </PrimaryButton>
      {/* flex-wrap: em tela muito estreita (zoom de 200%) os dois botões ficam um embaixo do outro. */}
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
