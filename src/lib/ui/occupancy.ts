/**
 * Lotação informada pela própria unidade: o funcionário responde em um toque, a cada 3 horas.
 * No MVP não há servidor para isso: os valores iniciais são simulados e a resposta dada em
 * /unidade fica só neste aparelho (localStorage). Nenhum dado de paciente passa por aqui.
 */
export type Lotacao = "tranquilo" | "moderado" | "lotado";

export interface OccupancyReport {
  nivel: Lotacao;
  /** Epoch em ms de quando a unidade respondeu. */
  em: number;
}

export interface Occupancy {
  nivel: Lotacao;
  minutosAtras: number;
  simulacao: boolean;
}

export const CHECKIN_INTERVAL_MIN = 180;
export const OCCUPANCY_STORAGE_KEY = "geosus.lotacao.v1";

export const LOTACAO_OPTIONS: ReadonlyArray<{ id: Lotacao; label: string; hint: string }> = [
  { id: "tranquilo", label: "Tranquilo", hint: "Pouca gente esperando" },
  { id: "moderado", label: "Moderado", hint: "Movimento normal" },
  { id: "lotado", label: "Lotado", hint: "Muita gente esperando" },
];

// Simulação: nível e há quantos minutos cada unidade de exemplo "respondeu".
const SIMULATED: Record<string, { nivel: Lotacao; minutosAtras: number }> = {
  "upa-bancarios": { nivel: "lotado", minutosAtras: 40 },
  "upa-valentina": { nivel: "moderado", minutosAtras: 95 },
  "usf-colibris-i": { nivel: "tranquilo", minutosAtras: 25 },
  "usf-vila-saude": { nivel: "tranquilo", minutosAtras: 130 },
  "hospital-trauma-hlucena": { nivel: "moderado", minutosAtras: 60 },
};

export type OccupancyStore = Pick<Storage, "getItem" | "setItem">;

function readReports(store: OccupancyStore | null): Record<string, OccupancyReport> {
  try {
    const parsed: unknown = JSON.parse(store?.getItem(OCCUPANCY_STORAGE_KEY) ?? "{}");
    return parsed && typeof parsed === "object" ? (parsed as Record<string, OccupancyReport>) : {};
  } catch {
    return {};
  }
}

/** Grava a resposta da unidade. Ex.: saveOccupancy(localStorage, "upa-bancarios", "lotado", Date.now()) */
export function saveOccupancy(store: OccupancyStore | null, unitId: string, nivel: Lotacao, agora: number): void {
  try {
    store?.setItem(OCCUPANCY_STORAGE_KEY, JSON.stringify({ ...readReports(store), [unitId]: { nivel, em: agora } }));
  } catch {
    // armazenamento bloqueado: a resposta vale só para esta tela
  }
}

/**
 * Lotação válida de uma unidade, ou null. Resposta com mais de 3 horas não vale:
 * o app prefere dizer "sem informação recente" a mostrar dado velho.
 */
export function occupancyOf(unitId: string, store: OccupancyStore | null, agora: number): Occupancy | null {
  const own = readReports(store)[unitId];
  if (own && isLotacao(own.nivel) && Number.isFinite(own.em)) {
    const minutosAtras = Math.max(0, Math.floor((agora - own.em) / 60000));
    return minutosAtras <= CHECKIN_INTERVAL_MIN ? { nivel: own.nivel, minutosAtras, simulacao: false } : null;
  }
  const sim = SIMULATED[unitId];
  return sim ? { ...sim, simulacao: true } : null;
}

function isLotacao(value: unknown): value is Lotacao {
  return value === "tranquilo" || value === "moderado" || value === "lotado";
}

export function lotacaoLabel(nivel: Lotacao): string {
  return LOTACAO_OPTIONS.find((o) => o.id === nivel)?.label ?? nivel;
}

/** Ex.: agoLabel(40) -> "há 40 min"; agoLabel(95) -> "há 1 h 35 min"; agoLabel(0) -> "agora". */
export function agoLabel(minutos: number): string {
  if (minutos < 1) return "agora";
  if (minutos < 60) return `há ${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m === 0 ? `há ${h} h` : `há ${h} h ${m} min`;
}

export const NO_OCCUPANCY_LINE = "Lotação: sem informação recente da unidade";

/** Ex.: "Lotação: Lotado · informado pela unidade há 40 min". */
export function occupancyLine(o: Occupancy | null): string {
  return o ? `Lotação: ${lotacaoLabel(o.nivel)} · informado pela unidade ${agoLabel(o.minutosAtras)}` : NO_OCCUPANCY_LINE;
}

/** Armazenamento do navegador, ou null no servidor / quando bloqueado. */
export function browserOccupancyStore(): OccupancyStore | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}
