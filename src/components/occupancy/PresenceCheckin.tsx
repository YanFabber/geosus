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

/** Unidade mostrada no resultado; `id` é o id da oferta, o mesmo que o POST /api/queue espera. */
export interface PresenceUnit {
  id: string;
  nome: string;
  lat: number;
  lng: number;
  servico: ServicoFila;
}

interface PresenceCheckinProps {
  /** Todas as unidades mostradas: a pessoa pode ir à sugerida ou à alternativa. Passe uma lista memoizada. */
  units: readonly PresenceUnit[];
  /** Posição atual do GPS (só existe depois de a pessoa tocar em "Usar minha localização"). */
  position: { lat: number; lng: number };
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

function statusLine(record: PresenceRecord): string {
  if (record.open) return `Você chegou a ${record.open.unitName} às ${clockLabel(record.open.chegada)}. Estamos contando o tempo.`;
  if (record.last) {
    return `Você ficou cerca de ${stayDurationLabel(record.last.minutes)} em ${record.last.unitName}. Obrigado por contribuir.`;
  }
  return "Contribuição ligada. A contagem começa quando você chegar à unidade.";
}

// Um passo por unidade mostrada; para na primeira que muda o registro (chegada a uma delas ou saída da visitada).
function stepThroughUnits(record: PresenceRecord, units: readonly PresenceUnit[], position: { lat: number; lng: number }) {
  for (const unit of units) {
    const step = presenceStep(record, unit, haversineKm(position, unit), Date.now());
    if (step.record !== record) return { ...step, unit };
  }
  return null;
}

/**
 * Presença por localização, opcional e desligada por padrão: com esta tela aberta, anota a chegada à
 * unidade e a saída, e envia só o tempo de permanência. Nunca aparece em caso de alarme (fica no /resultado).
 * Ex.: <PresenceCheckin units={presenceUnits} position={gps} />
 */
export function PresenceCheckin({ units, position }: PresenceCheckinProps) {
  const record = usePresenceRecord();
  const consent = record?.consent ?? false;
  const { lat, lng } = position;

  useEffect(() => {
    if (!consent) return;
    const step = stepThroughUnits(readPresence(presenceStorage() ?? null), units, { lat, lng });
    if (!step) return;
    savePresence(step.record);
    if (step.event?.tipo === "saiu") void sendStay(step.event.unitId, step.event.stay, step.unit.servico);
  }, [consent, lat, lng, units]);

  if (!record) return null;
  return (
    <section aria-labelledby="presenca-titulo" className="space-y-3 rounded-2xl border border-divider bg-card p-4">
      <h2 id="presenca-titulo" className="flex items-center gap-2 text-lg font-semibold text-ink">
        <LocateFixed aria-hidden="true" className="size-5 shrink-0" />
        Ajude a mostrar a lotação
      </h2>
      {consent ? (
        <ConsentedBody record={record} />
      ) : (
        <ConsentRequest onAccept={() => savePresence({ ...record, consent: true })} />
      )}
    </section>
  );
}

function ConsentRequest({ onAccept }: { onAccept: () => void }) {
  return (
    <>
      <p className="text-base text-ink">
        Se você deixar, o app anota a hora em que você chega à unidade e a hora em que sai. Só o tempo que você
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

function ConsentedBody({ record }: { record: PresenceRecord }) {
  return (
    <>
      <p role="status" aria-live="polite" className="text-base text-ink">
        {statusLine(record)}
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
