// Fonte 1 da lotação: painel da secretaria de saúde. João Pessoa ainda não publica esse dado, então o
// MVP usa um feed SIMULADO. Os campos copiam um painel que existe: "Filas de Atendimento UPA" do IgesDF
// (https://indicadores.igesdf.org.br/pagina-inicial/filasupa/, lido em 28/11/2026; detalhes em
// docs/fontes-lotacao.md). Lá o dado sai num Power BI, sem API aberta; aqui ele vira JSON.
// O feed simulado passa pelo mesmo leitor (`parseOfficialFeed`) que um feed real passaria.
import type { SourcedOccupancy } from "./lotacao-fontes";
import { type Lotacao, occupancyOf } from "./occupancy";

export type RiskColor = "azul" | "verde" | "amarelo" | "laranja" | "vermelho";

/** Fila de uma cor da classificação de risco, como no painel ("Pacientes aguardando atendimento"). */
export interface OfficialColorQueue {
  cor: RiskColor;
  aguardando: number;
  /** "Tempo Máximo para Atendimento": de quem espera há mais tempo, em minutos; null sem ninguém na fila. */
  tempoMaxMin: number | null;
}

/** Uma unidade no feed da secretaria. */
export interface OfficialQueueEntry {
  unidadeId: string;
  /** ISO 8601 do "Atualizado em" do painel. */
  atualizadoEm: string;
  pacientesNaUnidade: number;
  porCor: OfficialColorQueue[];
}

export interface OfficialFeed {
  unidades: OfficialQueueEntry[];
}

const RISK_COLORS: readonly RiskColor[] = ["azul", "verde", "amarelo", "laranja", "vermelho"];

// O GeoSUS orienta casos sem alarme, que na unidade viram azul ou verde: é a espera deles que importa.
const LOW_RISK: readonly RiskColor[] = ["azul", "verde"];

// Premissa, a calibrar com a secretaria. O painel dá o tempo MÁXIMO (não o médio), então as faixas
// são mais largas que as de uma espera média: 1 h e 3 h.
const MODERATE_FROM_MIN = 60;
const CROWDED_FROM_MIN = 180;

/** Maior espera entre azul e verde, em minutos; 0 se não há ninguém esperando nessas cores. */
export function lowRiskMaxWaitMin(entry: OfficialQueueEntry): number {
  const waits = entry.porCor.filter((q) => LOW_RISK.includes(q.cor)).map((q) => q.tempoMaxMin ?? 0);
  return Math.max(0, ...waits);
}

/** Ex.: levelFromOfficialWait(95) -> "moderado" */
export function levelFromOfficialWait(tempoMaxMin: number): Lotacao {
  if (tempoMaxMin >= CROWDED_FROM_MIN) return "lotado";
  return tempoMaxMin >= MODERATE_FROM_MIN ? "moderado" : "tranquilo";
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isColorQueue(value: unknown): value is OfficialColorQueue {
  if (typeof value !== "object" || value === null) return false;
  const q = value as Record<string, unknown>;
  const knownColor = RISK_COLORS.includes(q.cor as RiskColor);
  return knownColor && isCount(q.aguardando) && (q.tempoMaxMin === null || isCount(q.tempoMaxMin));
}

function isEntry(value: unknown): value is OfficialQueueEntry {
  if (typeof value !== "object" || value === null) return false;
  const e = value as Record<string, unknown>;
  const dated = typeof e.atualizadoEm === "string" && Number.isFinite(Date.parse(e.atualizadoEm));
  const queues = Array.isArray(e.porCor) && e.porCor.every(isColorQueue);
  return typeof e.unidadeId === "string" && e.unidadeId.length > 0 && dated && isCount(e.pacientesNaUnidade) && queues;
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
  const aguardando = entry.porCor.reduce((total, q) => total + q.aguardando, 0);
  return {
    fonte: "oficial",
    nivel: levelFromOfficialWait(lowRiskMaxWaitMin(entry)),
    minutosAtras,
    simulacao,
    amostra: aguardando,
  };
}

function queue(cor: RiskColor, aguardando: number, tempoMaxMin: number | null): OfficialColorQueue {
  return { cor, aguardando, tempoMaxMin };
}

// SIMULAÇÃO: números fictícios por nível. O nível de cada unidade vem da simulação que occupancy.ts já
// mantém (uma lista só de unidades de exemplo), para a demo contar a mesma história em qualquer fonte.
const SIMULATED_PANEL_BY_LEVEL: Record<Lotacao, Pick<OfficialQueueEntry, "pacientesNaUnidade" | "porCor">> = {
  tranquilo: {
    pacientesNaUnidade: 9,
    porCor: [queue("azul", 1, 20), queue("verde", 2, 35), queue("amarelo", 1, 15), queue("laranja", 0, null), queue("vermelho", 0, null)],
  },
  moderado: {
    pacientesNaUnidade: 31,
    porCor: [queue("azul", 3, 95), queue("verde", 9, 120), queue("amarelo", 4, 40), queue("laranja", 1, 10), queue("vermelho", 0, null)],
  },
  lotado: {
    pacientesNaUnidade: 58,
    porCor: [queue("azul", 6, 200), queue("verde", 22, 260), queue("amarelo", 9, 75), queue("laranja", 1, 12), queue("vermelho", 0, null)],
  },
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
  return { unidadeId: unitId, atualizadoEm, ...SIMULATED_PANEL_BY_LEVEL[level] };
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
