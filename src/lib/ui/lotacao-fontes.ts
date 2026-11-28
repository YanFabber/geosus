// Lotação com três fontes (decisão de produto de 28/11/2026): secretaria de saúde, equipe da unidade e
// presença por localização. Este módulo só escolhe qual leitura mostrar e diz de onde ela veio.
import { simulatedOfficialReading } from "./lotacao-oficial-sim";
import {
  agoLabel,
  CHECKIN_INTERVAL_MIN,
  lotacaoLabel,
  NO_OCCUPANCY_LINE,
  type Occupancy,
  occupancyOf,
  type OccupancyStore,
} from "./occupancy";
import { simulatedPresenceReading } from "./presenca-unidade";

export type OccupancySource = "oficial" | "equipe" | "presenca";

/** Leitura de lotação com a origem. É um `Occupancy`, então serve em tudo que já usa `Occupancy`. */
export interface SourcedOccupancy extends Occupancy {
  fonte: OccupancySource;
  /** Pessoas por trás do número: aguardando (secretaria) ou permanências medidas (presença). */
  amostra?: number;
}

/** Da mais confiável para a menos confiável. */
export const OCCUPANCY_SOURCE_ORDER: readonly OccupancySource[] = ["oficial", "equipe", "presenca"];

// Premissas, a calibrar no piloto: painel oficial atualiza em minutos; a equipe responde a cada 3 h;
// permanência medida há mais de 2 h já não descreve a unidade agora.
export const SOURCE_MAX_AGE_MIN: Record<OccupancySource, number> = {
  oficial: 30,
  equipe: CHECKIN_INTERVAL_MIN,
  presenca: 120,
};

function isFresh(reading: SourcedOccupancy): boolean {
  return reading.minutosAtras <= SOURCE_MAX_AGE_MIN[reading.fonte];
}

// Dado real vem antes de qualquer simulação; dentro de cada grupo vale a ordem das fontes.
function trustRank(reading: SourcedOccupancy): number {
  const sourceRank = OCCUPANCY_SOURCE_ORDER.indexOf(reading.fonte);
  return reading.simulacao ? OCCUPANCY_SOURCE_ORDER.length + sourceRank : sourceRank;
}

/**
 * Escolhe a leitura a mostrar: descarta as vencidas, prefere dado real a simulação e, no empate,
 * a fonte mais confiável e a leitura mais recente.
 * Ex.: pickOccupancy([daEquipe, daSecretaria])?.fonte -> "oficial"
 */
export function pickOccupancy(readings: readonly SourcedOccupancy[]): SourcedOccupancy | null {
  const fresh = readings.filter(isFresh);
  fresh.sort((a, b) => trustRank(a) - trustRank(b) || a.minutosAtras - b.minutosAtras);
  return fresh[0] ?? null;
}

function staffReading(unitId: string, store: OccupancyStore | null, agora: number): SourcedOccupancy | null {
  const staff = occupancyOf(unitId, store, agora);
  return staff ? { fonte: "equipe", ...staff } : null;
}

/**
 * Lotação de uma unidade considerando as três fontes. No MVP a secretaria e a presença são simuladas;
 * a resposta dada pela equipe em /unidade é real e, por isso, vence as duas.
 * Ex.: sourcedOccupancyOf("upa-bancarios", localStorage, Date.now())?.fonte -> "oficial"
 */
export function sourcedOccupancyOf(unitId: string, store: OccupancyStore | null, agora: number): SourcedOccupancy | null {
  const readings = [
    simulatedOfficialReading(unitId, agora),
    staffReading(unitId, store, agora),
    simulatedPresenceReading(unitId, agora),
  ];
  return pickOccupancy(readings.filter((r): r is SourcedOccupancy => r !== null));
}

function sourcePhrase(reading: SourcedOccupancy): string {
  const ago = agoLabel(reading.minutosAtras);
  if (reading.fonte === "oficial") return `Secretaria de Saúde · ${ago}`;
  if (reading.fonte === "equipe") return `informado pela unidade ${ago}`;
  const people = reading.amostra ? `de ${reading.amostra} pessoas` : "de quem passou por lá";
  return `estimada pela permanência ${people} · ${ago}`;
}

/** Ex.: "Lotação: Lotado · Secretaria de Saúde · há 5 min". Sem leitura, a mesma frase de `occupancyLine(null)`. */
export function sourcedOccupancyLine(reading: SourcedOccupancy | null): string {
  return reading ? `Lotação: ${lotacaoLabel(reading.nivel)} · ${sourcePhrase(reading)}` : NO_OCCUPANCY_LINE;
}
