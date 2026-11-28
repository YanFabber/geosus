// Fonte 3 da lotação: presença por localização. Da hora em que a pessoa chegou à unidade e da hora em
// que saiu sai a permanência; da permanência de várias pessoas sai a estimativa.
//
// Limite conhecido: um PWA não mede localização em segundo plano. A especificação W3C Geolocation só
// entrega posição a documento visível (https://www.w3.org/TR/geolocation/, passos de watchPosition).
// Medir chegada e saída com o app fechado pede app nativo. Por isso, no MVP, as permanências são SIMULADAS.
import type { SourcedOccupancy } from "./lotacao-fontes";
import { type Lotacao, occupancyOf } from "./occupancy";

/** Uma passagem pela unidade, em epoch ms. Não guarda quem é nem por onde andou. */
export interface UnitStay {
  chegada: number;
  saida: number;
}

// Menos que isso é quem passou na porta; mais que isso é plantão, internação ou aparelho esquecido.
const SHORTEST_VISIT_MIN = 5;
const LONGEST_VISIT_MIN = 12 * 60;

// Abaixo de 5 pessoas não se publica: pouca gente identifica alguém e não descreve a unidade
// (docs/pesquisa-movimento-p2p.md: "publicar só acima de um mínimo de pessoas").
export const MIN_STAYS_TO_PUBLISH = 5;

// Premissa, a calibrar no piloto: a permanência inclui o atendimento, então as faixas são mais
// largas que as da espera (45 min e 2 h).
const MODERATE_FROM_MIN = 45;
const CROWDED_FROM_MIN = 120;

/** Minutos entre chegar e sair, ou null se não parece um atendimento. Ex.: 95 */
export function stayMinutes(stay: UnitStay): number | null {
  const minutes = Math.floor((stay.saida - stay.chegada) / 60_000);
  return minutes >= SHORTEST_VISIT_MIN && minutes <= LONGEST_VISIT_MIN ? minutes : null;
}

function validMinutes(stays: readonly UnitStay[]): number[] {
  return stays.map(stayMinutes).filter((m): m is number => m !== null);
}

function median(sorted: readonly number[]): number {
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Permanência mediana em minutos (um valor extremo não puxa a mediana), ou null sem permanência válida. */
export function medianStayMinutes(stays: readonly UnitStay[]): number | null {
  const minutes = validMinutes(stays).sort((a, b) => a - b);
  return minutes.length > 0 ? median(minutes) : null;
}

/** Nível para uma permanência em minutos. Ex.: levelFromStayMinutes(95) -> "moderado" */
export function levelFromStayMinutes(minutes: number): Lotacao {
  if (minutes >= CROWDED_FROM_MIN) return "lotado";
  return minutes >= MODERATE_FROM_MIN ? "moderado" : "tranquilo";
}

/** Nível pela permanência mediana; null com menos de MIN_STAYS_TO_PUBLISH permanências válidas. */
export function levelFromStays(stays: readonly UnitStay[]): Lotacao | null {
  if (validMinutes(stays).length < MIN_STAYS_TO_PUBLISH) return null;
  return levelFromStayMinutes(medianStayMinutes(stays) ?? 0);
}

/**
 * Permanências -> leitura de lotação, com o número de pessoas e a idade da saída mais recente.
 * Ex.: presenceReading(stays, Date.now(), false)?.fonte -> "presenca"
 */
export function presenceReading(stays: readonly UnitStay[], agora: number, simulacao: boolean): SourcedOccupancy | null {
  const nivel = levelFromStays(stays);
  if (nivel === null) return null;
  const valid = stays.filter((s) => stayMinutes(s) !== null);
  const lastExit = Math.max(...valid.map((s) => s.saida));
  const minutosAtras = Math.max(0, Math.floor((agora - lastExit) / 60_000));
  return { fonte: "presenca", nivel, minutosAtras, simulacao, amostra: valid.length };
}

// SIMULAÇÃO: permanências fictícias (minutos) por nível. O nível de cada unidade vem da simulação de
// occupancy.ts, como na fonte da secretaria.
const SIMULATED_STAY_MINUTES: Record<Lotacao, readonly number[]> = {
  tranquilo: [20, 25, 30, 35, 40],
  moderado: [60, 70, 80, 95, 110],
  lotado: [130, 150, 160, 170, 190, 210],
};
const SIMULATED_EXIT_SPACING_MIN = 14;

/** Leitura simulada por presença para uma unidade de exemplo, ou null. Sempre `simulacao: true`. */
export function simulatedPresenceReading(unitId: string, agora: number): SourcedOccupancy | null {
  const level = occupancyOf(unitId, null, agora)?.nivel;
  if (!level) return null;
  const stays = SIMULATED_STAY_MINUTES[level].map((minutes, i) => {
    const saida = agora - (i + 1) * SIMULATED_EXIT_SPACING_MIN * 60_000;
    return { chegada: saida - minutes * 60_000, saida };
  });
  return presenceReading(stays, agora, true);
}
