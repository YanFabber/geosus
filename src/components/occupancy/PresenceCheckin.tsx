"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { LocateFixed } from "lucide-react";
import { postQueueReport } from "@/lib/ui/api-client";
import { haversineKm } from "@/lib/ui/backend-adapter";
import type { ServicoFila } from "@/lib/ui/contracts";
import { getDeviceId, makeRandomId } from "@/lib/ui/device-id";
import {
  EMPTY_PRESENCE,
  PRESENCE_STORAGE_KEY,
  type PresenceRecord,
  presenceStep,
  readPresence,
  stayDurationLabel,
  stayReport,
  writePresence,
} from "@/lib/ui/presenca-checkin";
import type { UnitStay } from "@/lib/ui/presenca-unidade";

interface PresenceCheckinProps {
  /** Unidade indicada; `id` é o id da oferta, o mesmo que o POST /api/queue espera. */
  unit: { id: string; nome: string; lat: number; lng: number };
  /** Posição atual do GPS (só existe depois de a pessoa tocar em "Usar minha localização"). */
  position: { lat: number; lng: number };
  servico: ServicoFila;
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function presenceStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function snapshot(): string {
  return presenceStorage()?.getItem(PRESENCE_STORAGE_KEY) ?? "";
}

function savePresence(record: PresenceRecord): void {
  writePresence(presenceStorage() ?? null, record);
  listeners.forEach((listener) => listener());
}

/** Registro de presença deste aparelho; null no servidor e na hidratação. */
function usePresenceRecord(): PresenceRecord | null {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => (raw === null ? null : readPresence(presenceStorage() ?? null)), [raw]);
}

// Só a duração sai do aparelho, pelo mesmo POST /api/queue do relato (com hash do aparelho e chave de idempotência).
async function sendStay(unitId: string, stay: UnitStay, servico: ServicoFila): Promise<void> {
  const report = stayReport(stay);
  if (!report) return;
  const deviceId = getDeviceId(presenceStorage(), () => makeRandomId(crypto));
  await postQueueReport({ unitId, servico, ...report, deviceId });
}

function clockLabel(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Recife" });
}

function statusLine(record: PresenceRecord, unitName: string): string {
  if (record.open) return `Você chegou a ${record.open.unitName} às ${clockLabel(record.open.chegada)}. Estamos contando o tempo.`;
  if (record.last) {
    return `Você ficou cerca de ${stayDurationLabel(record.last.minutes)} em ${record.last.unitName}. Obrigado por contribuir.`;
  }
  return `Contribuição ligada. A contagem começa quando você chegar a ${unitName}.`;
}

/**
 * Presença por localização, opcional e desligada por padrão: com esta tela aberta, anota a chegada à
 * unidade e a saída, e envia só o tempo de permanência. Nunca aparece em caso de alarme (fica no /resultado).
 * Ex.: <PresenceCheckin unit={card.unidade} position={gps} servico="clinica_geral" />
 */
export function PresenceCheckin({ unit, position, servico }: PresenceCheckinProps) {
  const record = usePresenceRecord();
  const consent = record?.consent ?? false;
  const { id, nome, lat, lng } = unit;

  useEffect(() => {
    if (!consent) return;
    const current = readPresence(presenceStorage() ?? null);
    const km = haversineKm({ lat: position.lat, lng: position.lng }, { lat, lng });
    const step = presenceStep(current, { id, nome }, km, Date.now());
    if (step.record !== current) savePresence(step.record);
    if (step.event?.tipo === "saiu") void sendStay(step.event.unitId, step.event.stay, servico);
  }, [consent, position.lat, position.lng, id, nome, lat, lng, servico]);

  if (!record) return null;
  return (
    <section aria-labelledby="presenca-titulo" className="space-y-3 rounded-2xl border border-divider bg-card p-4">
      <h2 id="presenca-titulo" className="flex items-center gap-2 text-lg font-semibold text-ink">
        <LocateFixed aria-hidden="true" className="size-5 shrink-0" />
        Ajude a mostrar a lotação
      </h2>
      {consent ? (
        <ConsentedBody record={record} unitName={nome} />
      ) : (
        <ConsentRequest unitName={nome} onAccept={() => savePresence({ ...record, consent: true })} />
      )}
    </section>
  );
}

function ConsentRequest({ unitName, onAccept }: { unitName: string; onAccept: () => void }) {
  return (
    <>
      <p className="text-base text-ink">
        Se você deixar, o app anota a hora em que você chega a {unitName} e a hora em que sai. Só o tempo que você
        ficou é enviado: sem nome e sem o caminho que você fez.
      </p>
      <p className="text-small text-meta">Funciona só com esta tela aberta. Você pode parar quando quiser.</p>
      <button
        type="button"
        onClick={onAccept}
        className="flex min-h-12 w-full items-center justify-center rounded-xl border-[1.5px] border-brand bg-white px-4 text-base font-semibold text-brand"
      >
        Contribuir com a lotação
      </button>
    </>
  );
}

function ConsentedBody({ record, unitName }: { record: PresenceRecord; unitName: string }) {
  return (
    <>
      <p role="status" aria-live="polite" className="text-base text-ink">
        {statusLine(record, unitName)}
      </p>
      <p className="text-small text-meta">Deixe esta tela aberta. Com o app fechado, nada é medido.</p>
      <button
        type="button"
        onClick={() => savePresence(EMPTY_PRESENCE)}
        className="flex min-h-12 w-full items-center justify-center text-base font-semibold text-brand underline underline-offset-4"
      >
        Parar de contribuir
      </button>
    </>
  );
}
