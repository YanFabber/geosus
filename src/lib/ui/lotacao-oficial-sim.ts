// Fonte 1 da lotação: painel da secretaria de saúde. João Pessoa ainda não publica esse dado, então o
// MVP usa um feed SIMULADO. O feed simulado passa pelo mesmo leitor (`parseOfficialFeed`) que um feed
// real passaria: trocar a simulação pela API é trocar de onde o JSON vem.
import type { SourcedOccupancy } from "./lotacao-fontes";
import { type Lotacao, occupancyOf } from "./occupancy";

/** Uma unidade no feed da secretaria. Formato proposto; ajustar ao da API real quando houver convênio. */
export interface OfficialQueueEntry {
  unidadeId: string;
  /** ISO 8601 de quando o painel foi atualizado. */
  atualizadoEm: string;
  /** Pessoas aguardando atendimento. */
  aguardando: number;
  /** Espera média até o atendimento, em minutos. */
  esperaMediaMin: number;
}

export interface OfficialFeed {
  unidades: OfficialQueueEntry[];
}

// Premissa, a calibrar com a secretaria: mesmas faixas que o relato de espera usava (30 min e 2 h).
const MODERATE_FROM_MIN = 30;
const CROWDED_FROM_MIN = 120;

/** Ex.: levelFromOfficialWait(45) -> "moderado" */
export function levelFromOfficialWait(esperaMediaMin: number): Lotacao {
  if (esperaMediaMin >= CROWDED_FROM_MIN) return "lotado";
  return esperaMediaMin >= MODERATE_FROM_MIN ? "moderado" : "tranquilo";
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isEntry(value: unknown): value is OfficialQueueEntry {
  if (typeof value !== "object" || value === null) return false;
  const e = value as Record<string, unknown>;
  const dated = typeof e.atualizadoEm === "string" && Number.isFinite(Date.parse(e.atualizadoEm));
  return typeof e.unidadeId === "string" && e.unidadeId.length > 0 && dated && isCount(e.aguardando) && isCount(e.esperaMediaMin);
}

/**
 * Lê o corpo do feed da secretaria. Qualquer coisa fora do formato vira null: sem dado confiável,
 * o app cai para a próxima fonte em vez de mostrar número errado.
 * Ex.: parseOfficialFeed({ unidades: [] }) -> []
 */
export function parseOfficialFeed(json: unknown): OfficialQueueEntry[] | null {
  if (typeof json !== "object" || json === null) return null;
  const unidades = (json as Record<string, unknown>).unidades;
  return Array.isArray(unidades) && unidades.every(isEntry) ? unidades : null;
}

/** Entrada do feed -> leitura de lotação. Ex.: officialReading(entry, Date.now(), false).fonte -> "oficial" */
export function officialReading(entry: OfficialQueueEntry, agora: number, simulacao: boolean): SourcedOccupancy {
  const minutosAtras = Math.max(0, Math.floor((agora - Date.parse(entry.atualizadoEm)) / 60_000));
  return {
    fonte: "oficial",
    nivel: levelFromOfficialWait(entry.esperaMediaMin),
    minutosAtras,
    simulacao,
    amostra: entry.aguardando,
  };
}

// SIMULAÇÃO: números fictícios por nível. O nível de cada unidade vem da simulação que occupancy.ts já
// mantém (uma lista só de unidades de exemplo), para a demo contar a mesma história em qualquer fonte.
const SIMULATED_QUEUE_BY_LEVEL: Record<Lotacao, { aguardando: number; esperaMediaMin: number }> = {
  tranquilo: { aguardando: 3, esperaMediaMin: 15 },
  moderado: { aguardando: 14, esperaMediaMin: 65 },
  lotado: { aguardando: 38, esperaMediaMin: 150 },
};

// Idade do dado entre 3 e 8 min, fixa por unidade (não muda a cada render).
function simulatedAgeMin(unitId: string): number {
  const sum = [...unitId].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return 3 + (sum % 6);
}

function simulatedEntry(unitId: string, agora: number): OfficialQueueEntry | null {
  const level = occupancyOf(unitId, null, agora)?.nivel;
  if (!level) return null;
  const atualizadoEm = new Date(agora - simulatedAgeMin(unitId) * 60_000).toISOString();
  return { unidadeId: unitId, atualizadoEm, ...SIMULATED_QUEUE_BY_LEVEL[level] };
}

/** Feed fictício da secretaria para as unidades pedidas (as desconhecidas ficam de fora). */
export function simulatedOfficialFeed(unitIds: readonly string[], agora: number): OfficialFeed {
  const unidades = unitIds.map((id) => simulatedEntry(id, agora)).filter((e): e is OfficialQueueEntry => e !== null);
  return { unidades };
}

/** Leitura simulada da secretaria para uma unidade de exemplo, ou null. Sempre `simulacao: true`. */
export function simulatedOfficialReading(unitId: string, agora: number): SourcedOccupancy | null {
  const entry = parseOfficialFeed(simulatedOfficialFeed([unitId], agora))?.[0];
  return entry ? officialReading(entry, agora, true) : null;
}
