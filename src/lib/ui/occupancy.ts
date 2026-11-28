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
  "upa-bancarios-dr-luiz-lindbergh-farias": { nivel: "lotado", minutosAtras: 40 },
  "upa-valentina-celio-pires-de-sa": { nivel: "moderado", minutosAtras: 95 },
  "upa-oceania": { nivel: "moderado", minutosAtras: 20 },
  "upa-cruz-das-armas-augusto-almeida-filho": { nivel: "tranquilo", minutosAtras: 70 },
  "hospital-de-emergencia-e-trauma-senador-humberto-lucena": { nivel: "moderado", minutosAtras: 60 },
  "complexo-hospitalar-de-mangabeira-gov-tarcisio-burity-ortotrauma": { nivel: "lotado", minutosAtras: 15 },
  "usf-colibris-i": { nivel: "tranquilo", minutosAtras: 25 },
  "usf-vila-saude": { nivel: "tranquilo", minutosAtras: 130 },
  "usf-integrada-cruz-das-armas-ii": { nivel: "moderado", minutosAtras: 50 },
  "usf-mandacaru-vii": { nivel: "lotado", minutosAtras: 85 },
  // ids dos dados de exemplo (usados só quando o servidor não responde)
  "upa-bancarios": { nivel: "lotado", minutosAtras: 40 },
  "upa-valentina": { nivel: "moderado", minutosAtras: 95 },
  "hospital-trauma-hlucena": { nivel: "moderado", minutosAtras: 60 },
};

/** A lotação é da unidade inteira: "upa-oceania:upa" (id da oferta) e "upa-oceania" são a mesma chave. */
function unitKey(id: string): string {
  return id.split(":")[0];
}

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
    store?.setItem(OCCUPANCY_STORAGE_KEY, JSON.stringify({ ...readReports(store), [unitKey(unitId)]: { nivel, em: agora } }));
  } catch {
    // armazenamento bloqueado: a resposta vale só para esta tela
  }
}

/**
 * Lotação válida de uma unidade, ou null. Resposta com mais de 3 horas não vale:
 * o app prefere dizer "sem informação recente" a mostrar dado velho.
 */
export function occupancyOf(unitId: string, store: OccupancyStore | null, agora: number): Occupancy | null {
  const own = readReports(store)[unitKey(unitId)];
  if (own && isLotacao(own.nivel) && Number.isFinite(own.em)) {
    const minutosAtras = Math.max(0, Math.floor((agora - own.em) / 60000));
    return minutosAtras <= CHECKIN_INTERVAL_MIN ? { nivel: own.nivel, minutosAtras, simulacao: false } : null;
  }
  const sim = SIMULATED[unitKey(unitId)];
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

/** Ex.: durationLabel(95) -> "1 h 35 min". */
export function durationLabel(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

// Simulação: no produto, este tempo viria de visitas anônimas (chegada e saída) cruzadas com a lotação da hora.
const CARE_MIN: Record<"usf" | "upa" | "hospital", Record<Lotacao, number>> = {
  usf: { tranquilo: 25, moderado: 50, lotado: 90 },
  upa: { tranquilo: 40, moderado: 90, lotado: 180 },
  hospital: { tranquilo: 60, moderado: 120, lotado: 240 },
};

/** Ex.: careTimeLine("lotado", "upa") -> "Tempo estimado de atendimento: cerca de 3 h". Sempre simulado no MVP. */
export function careTimeLine(nivel: Lotacao, tipo: keyof typeof CARE_MIN): string {
  return `Tempo estimado de atendimento: cerca de ${durationLabel(CARE_MIN[tipo][nivel])}`;
}

/** Versão curta para linhas compactas. Ex.: careTimeShort("lotado", "upa") -> "espera ~3 h". Sempre simulado no MVP. */
export function careTimeShort(nivel: Lotacao, tipo: keyof typeof CARE_MIN): string {
  return `espera ~${durationLabel(CARE_MIN[tipo][nivel])}`;
}

/** Desvio máximo aceito para trocar a unidade mais próxima por uma menos cheia. */
export const MAX_DETOUR_KM = 5;
const RANK: Record<Lotacao, number> = { tranquilo: 0, moderado: 1, lotado: 2 };

interface Rankable {
  unidade: { id: string };
  distanciaKm: number;
  abertaAgora: boolean;
}

/**
 * Põe na frente a alternativa aberta e menos cheia, se ficar até MAX_DETOUR_KM mais longe que a primeira.
 * Sem lotação conhecida nas duas, a ordem por distância não muda. Devolve o id promovido, ou null.
 */
export function preferLessCrowded<T extends Rankable>(
  cards: readonly T[],
  levelOf: (unitId: string) => Lotacao | null,
): { cards: T[]; promovida: string | null } {
  const [first, ...rest] = cards;
  const base = first ? levelOf(first.unidade.id) : null;
  if (!first || base === null) return { cards: [...cards], promovida: null };
  const better = rest.find((c) => {
    const nivel = levelOf(c.unidade.id);
    return (
      c.abertaAgora && nivel !== null && RANK[nivel] < RANK[base] && c.distanciaKm - first.distanciaKm <= MAX_DETOUR_KM
    );
  });
  if (!better) return { cards: [...cards], promovida: null };
  return { cards: [better, first, ...rest.filter((c) => c !== better)], promovida: better.unidade.id };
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
