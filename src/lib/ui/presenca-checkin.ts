// Presença por localização no que um PWA consegue fazer: com a tela aberta e o consentimento da pessoa,
// o app anota a hora em que ela entra no raio da unidade e a hora em que sai. Usa a posição que
// `watchPosition` (src/lib/ui/geolocation.ts) já entrega no /resultado. Com o app fechado nada é medido
// (W3C Geolocation: posição só para documento visível); isso fica para app nativo.
import type { TempoNaUnidade } from "./backend-types";
import type { NivelFila } from "./contracts";
import type { Lotacao } from "./occupancy";
import { levelFromStayMinutes, stayMinutes, type UnitStay } from "./presenca-unidade";

// `haversineKm` arredonda para 0,1 km: "até 0,1" cobre uns 150 m, "a partir de 0,3" começa em 250 m.
// A folga entre os dois evita abrir e fechar a visita com o GPS oscilando na porta.
export const ARRIVAL_WITHIN_KM = 0.1;
export const DEPARTURE_FROM_KM = 0.3;

export const PRESENCE_STORAGE_KEY = "geosus.presenca.v1";

export interface PresenceVisit {
  unitId: string;
  unitName: string;
  /** Epoch em ms da chegada. */
  chegada: number;
}

/** O que fica no aparelho. A coordenada nunca é guardada: só unidade, hora de chegada e duração. */
export interface PresenceRecord {
  /** Desligado por padrão; a pessoa liga num toque e pode desligar. */
  consent: boolean;
  open: PresenceVisit | null;
  last: { unitName: string; minutes: number } | null;
}

export const EMPTY_PRESENCE: PresenceRecord = { consent: false, open: null, last: null };

export type PresenceEvent = { tipo: "chegou" } | { tipo: "saiu"; unitId: string; stay: UnitStay } | null;

export type PresenceStore = Pick<Storage, "getItem" | "setItem">;

function isVisit(value: unknown): value is PresenceVisit {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.unitId === "string" && typeof v.unitName === "string" && Number.isFinite(v.chegada);
}

function isLast(value: unknown): value is NonNullable<PresenceRecord["last"]> {
  if (typeof value !== "object" || value === null) return false;
  const l = value as Record<string, unknown>;
  return typeof l.unitName === "string" && Number.isFinite(l.minutes);
}

function isRecord(value: unknown): value is PresenceRecord {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  return typeof r.consent === "boolean" && (r.open === null || isVisit(r.open)) && (r.last === null || isLast(r.last));
}

/** Lê o registro do aparelho. Sem nada salvo ou com conteúdo estranho, devolve "sem consentimento". */
export function readPresence(store: PresenceStore | null): PresenceRecord {
  try {
    const parsed: unknown = JSON.parse(store?.getItem(PRESENCE_STORAGE_KEY) ?? "null");
    return isRecord(parsed) ? parsed : EMPTY_PRESENCE;
  } catch {
    return EMPTY_PRESENCE;
  }
}

/** Grava o registro. Ex.: writePresence(localStorage, { ...record, consent: true }) */
export function writePresence(store: PresenceStore | null, record: PresenceRecord): void {
  try {
    store?.setItem(PRESENCE_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // armazenamento bloqueado: a contribuição vale só enquanto a tela estiver aberta
  }
}

function closeVisit(record: PresenceRecord, visit: PresenceVisit, agora: number): { record: PresenceRecord; event: PresenceEvent } {
  const stay = { chegada: visit.chegada, saida: agora };
  const minutes = stayMinutes(stay);
  if (minutes === null) return { record: { ...record, open: null }, event: null };
  const last = { unitName: visit.unitName, minutes };
  return { record: { ...record, open: null, last }, event: { tipo: "saiu", unitId: visit.unitId, stay } };
}

/**
 * Um passo da presença: recebe o registro, a unidade indicada, a distância atual até ela (km) e a hora.
 * Abre a visita ao chegar, fecha ao sair, e não faz nada sem consentimento.
 * Ex.: presenceStep(record, { id: "upa-x:upa", nome: "UPA X" }, 0.1, Date.now()).event -> { tipo: "chegou" }
 */
export function presenceStep(
  record: PresenceRecord,
  unit: { id: string; nome: string },
  km: number,
  agora: number,
): { record: PresenceRecord; event: PresenceEvent } {
  if (!record.consent) return { record, event: null };
  const visit = record.open;
  if (!visit && km <= ARRIVAL_WITHIN_KM) {
    return { record: { ...record, open: { unitId: unit.id, unitName: unit.nome, chegada: agora } }, event: { tipo: "chegou" } };
  }
  if (visit && visit.unitId === unit.id && km >= DEPARTURE_FROM_KM) return closeVisit(record, visit, agora);
  return { record, event: null };
}

const NIVEL_BY_LOTACAO: Record<Lotacao, NivelFila> = { tranquilo: "curta", moderado: "media", lotado: "longa" };

function timeBucket(minutes: number): TempoNaUnidade {
  if (minutes < 30) return "menos_de_30_min";
  if (minutes < 60) return "30_a_59_min";
  return minutes <= 120 ? "1_a_2_horas" : "2_horas_ou_mais";
}

/**
 * Permanência -> o que o POST /api/queue aceita (nível de movimento e faixa de tempo). Só a duração
 * sai do aparelho. Ex.: stayReport(stay) -> { nivel: "media", tempoNaUnidade: "30_a_59_min" }
 */
export function stayReport(stay: UnitStay): { nivel: NivelFila; tempoNaUnidade: TempoNaUnidade } | null {
  const minutes = stayMinutes(stay);
  if (minutes === null) return null;
  return { nivel: NIVEL_BY_LOTACAO[levelFromStayMinutes(minutes)], tempoNaUnidade: timeBucket(minutes) };
}

/** Ex.: stayDurationLabel(80) -> "1 h 20 min" */
export function stayDurationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest === 0 ? `${Math.floor(minutes / 60)} h` : `${Math.floor(minutes / 60)} h ${rest} min`;
}
