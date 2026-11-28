"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoadingState } from "@/components/base/LoadingState";
import { DemoBanner } from "@/components/base/DemoBanner";
import type { FlowState, Origem, TriageResultado, Urgencia } from "@/lib/ui/contracts";
import { clearFlow, sessionFlowStorage, useClientReady, useFlowState, writeFlow } from "@/lib/ui/flow-store";
import { alarmFromResult, routeForFlow } from "@/lib/ui/result-route";
import { DECISION_FOOTER, resultTitle, SAFE_FALLBACK_SUBTITLE, searchAnnouncement } from "@/lib/ui/result-copy";
import { unitsStateComesBeforeWarnings } from "@/lib/ui/result-order";
import { LocationPicker } from "@/components/flow/LocationPicker";
import { PresenceCheckin, type PresenceUnit } from "@/components/occupancy/PresenceCheckin";
import { toServicoFila } from "@/lib/ui/queue-display";
import { ResultActions } from "./ResultActions";
import { NeedBairroState } from "./ResultStates";
import { UnitsSection } from "./UnitsSection";
import { useLiveLocation } from "./useLiveLocation";
import { useResultData } from "./useResultData";
import { WarningSigns } from "./WarningSigns";
import { cn } from "@/lib/utils";

const URGENCY_TONE: Record<Urgencia, { label: string; card: string; eyebrow: string }> = {
  nao_urgente: { label: "Pouco urgente · hoje", card: "bg-ok-bg text-ink", eyebrow: "text-ok" },
  urgente: { label: "Urgente · vá hoje", card: "bg-warn-bg text-ink", eyebrow: "text-warn" },
  emergencia: { label: "Muito urgente · vá agora", card: "bg-alarm text-alarm-fg", eyebrow: "text-alarm-fg" },
};

/** Orquestra /resultado a partir do estado do fluxo (sessionStorage). */
export function ResultView() {
  const ready = useClientReady();
  const flow = useFlowState();
  const router = useRouter();
  const route = ready ? routeForFlow(flow) : null;

  useEffect(() => {
    if (route === "inicio") router.replace("/");
    if (route !== "alarme") return;
    if (flow?.resultado && !flow.alarme) writeFlow(sessionFlowStorage(), { alarme: alarmFromResult(flow.resultado) });
    router.replace("/alarme");
  }, [route, flow, router]);

  if (route !== "resultado" || !flow?.resultado) {
    return <LoadingState message="Montando sua orientação…" />;
  }
  return <ResultBody flow={flow} resultado={flow.resultado} />;
}

function ResultBody({ flow, resultado }: { flow: FlowState; resultado: TriageResultado }) {
  const router = useRouter();
  const { position, reference, tracking } = useLiveLocation(flow.origem);
  const { data, retry } = useResultData({
    servico: resultado.servico,
    urgencia: resultado.urgencia,
    origem: reference,
  });
  const summaryRequest = useMemo(
    () => ({ relato: flow.relato, turnos: flow.turnos, urgencia: resultado.urgencia }),
    [flow.relato, flow.turnos, resultado.urgencia],
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const presenceUnits = useMemo<PresenceUnit[]>(() => {
    if (data.status !== "ok") return [];
    return data.cards.map(({ unidade: u }) => ({
      id: u.id,
      nome: u.nome,
      lat: u.lat,
      lng: u.lng,
      servico: toServicoFila(resultado.servico, u.perfil),
    }));
  }, [data, resultado.servico]);

  // Defesa extra: o backend manda `fluxo_alarme` para SAMU, que /resultado já desvia antes.
  useEffect(() => {
    if (data.status === "alarm") router.replace("/alarme");
  }, [data.status, router]);

  function changeOrigin(origem: Origem): void {
    writeFlow(sessionFlowStorage(), { origem });
    setActiveId(null);
  }

  function restart(): void {
    clearFlow(sessionFlowStorage());
    router.push("/");
  }

  const unitsSection = position && reference ? (
    <UnitsSection
      data={data}
      resultado={resultado}
      origem={position}
      origemBusca={reference}
      tracking={tracking}
      activeId={activeId}
      onActivate={setActiveId}
      onRetry={retry}
    />
  ) : null;
  const unitsFirst = unitsStateComesBeforeWarnings(data.status);

  return (
    <div className="space-y-6">
      {data.status === "ok" && data.source === "mock" ? (
        <div className="-mx-4 -mt-6">
          <DemoBanner kind="mock" />
        </div>
      ) : null}
      <p role="status" aria-live="polite" className="sr-only">
        {searchAnnouncement(data.status, data.status === "ok" ? data.cards.length : 0)}
      </p>
      <ResultHeader flow={flow} resultado={resultado} />
      {unitsFirst ? unitsSection : null}
      <WarningSigns servico={resultado.servico} />
      {data.status === "needBairro" ? (
        <NeedBairroState>
          <LocationPicker value={null} onChange={changeOrigin} variant="full" />
        </NeedBairroState>
      ) : (
        <LocationPicker value={position} onChange={changeOrigin} variant="full" />
      )}
      {unitsFirst ? null : unitsSection}
      {presenceUnits.length > 0 && position?.tipo === "gps" ? (
        <PresenceCheckin units={presenceUnits} position={position} />
      ) : null}
      <ResultActions
        summaryRequest={summaryRequest}
        onRestart={restart}
      />
      <p className="text-base font-medium text-ink">{DECISION_FOOTER}</p>
    </div>
  );
}

function ResultHeader({ flow, resultado }: { flow: FlowState; resultado: TriageResultado }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const safeFallback = flow.source === "fallback_seguro";
  const title = resultTitle(resultado.servico);
  const tone = URGENCY_TONE[resultado.urgencia];
  return (
    <header className={cn("space-y-2 rounded-2xl p-4", tone.card)}>
      <p className={cn("text-small font-bold tracking-wide uppercase", tone.eyebrow)}>{tone.label}</p>
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl leading-tight font-semibold outline-none">
        {title.titulo}
      </h1>
      <p className="text-base">
        {safeFallback ? SAFE_FALLBACK_SUBTITLE : `${title.subtitulo} ${resultado.justificativa}`}
      </p>
    </header>
  );
}
