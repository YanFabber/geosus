import neighborhoodData from "../data/neighborhoods.json";
import unitData from "../data/units.json";
import type { Bairro, Unidade, UnidadeMapa } from "./types";

export const neighborhoods: Bairro[] = neighborhoodData;
export const units = unitData as Unidade[];

const neighborhoodsById = new Map(neighborhoods.map((bairro) => [bairro.id, bairro]));
const offersById = new Map(units.flatMap((unidade) =>
  unidade.ofertas.map((oferta) => [oferta.id, { unidade, oferta }] as const),
));

export function findNeighborhood(id: string) {
  return neighborhoodsById.get(id);
}

export function findOffer(id: string) {
  return offersById.get(id)?.oferta;
}

export function findUnitByOffer(id: string) {
  return offersById.get(id)?.unidade;
}

export function unitCard(unit: Unidade): UnidadeMapa {
  const { pendencia, ...fields } = unit;
  const possuiOfertaVerificada = unit.ofertas.some((offer) => offer.verificadaEm !== null);
  const comoChegarUrl = unit.endereco && possuiOfertaVerificada
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${unit.lat},${unit.lng}`)}`
    : null;

  return { ...fields, dadosPendentes: pendencia !== null || !possuiOfertaVerificada, comoChegarUrl };
}
