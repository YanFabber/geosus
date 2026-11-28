import type { Unidade, UnitsResponse } from "./contracts";
import { directionsUrl } from "./maps-url";
import { isOpenNow } from "./result-copy";

export interface UnitCardData {
  index: 1 | 2;
  unidade: Unidade;
  distanciaKm: number;
  abertaAgora: boolean;
  motivo?: string;
  comoChegarUrl: string;
}

const MAX_CARDS = 2;

/**
 * Até 2 cartões: a recomendada (dados do código) e a primeira alternativa.
 * A API não diz se a alternativa está aberta, então calculamos pelo horário (fuso de Recife).
 * Ex.: buildCards(unitsResponse, new Date()).map((c) => c.index) -> [1, 2]
 */
export function buildCards(units: UnitsResponse, agora: Date): UnitCardData[] {
  const first: UnitCardData = {
    index: 1,
    unidade: units.unidade,
    distanciaKm: units.distanciaKm,
    abertaAgora: units.abertaAgora,
    motivo: units.motivo,
    comoChegarUrl: units.comoChegarUrl,
  };
  const alternatives = units.alternativas.slice(0, MAX_CARDS - 1).map(
    (alt): UnitCardData => ({
      index: 2,
      unidade: alt.unidade,
      distanciaKm: alt.distanciaKm,
      abertaAgora: isOpenNow(alt.unidade, agora),
      comoChegarUrl: directionsUrl(alt.unidade.lat, alt.unidade.lng),
    }),
  );
  return [first, ...alternatives];
}
