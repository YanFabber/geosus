import type { TipoUnidade, Unidade, UnitsResponse } from "./contracts";

export interface MapUnit {
  unidade: Unidade;
  distanciaKm: number;
}

export type MapFilter = "todas" | TipoUnidade;

export const MAP_FILTERS: ReadonlyArray<{ id: MapFilter; label: string }> = [
  { id: "todas", label: "Todas" },
  { id: "usf", label: "UBS / USF" },
  { id: "upa", label: "UPA" },
  { id: "hospital", label: "Hospitais" },
];

/**
 * Junta principal + alternativas de várias buscas, sem repetir unidade, da mais perto para a mais longe.
 * Ex.: collectUnits([upaResponse, usfResponse]).map((u) => u.unidade.id)
 */
export function collectUnits(responses: UnitsResponse[]): MapUnit[] {
  const byId = new Map<string, MapUnit>();
  for (const r of responses) {
    for (const u of [{ unidade: r.unidade, distanciaKm: r.distanciaKm }, ...r.alternativas]) {
      if (!byId.has(u.unidade.id)) byId.set(u.unidade.id, u);
    }
  }
  return [...byId.values()].sort((a, b) => a.distanciaKm - b.distanciaKm);
}

/** Ex.: filterUnits(units, "upa") devolve só as UPAs; "todas" devolve a lista inteira. */
export function filterUnits(units: MapUnit[], filter: MapFilter): MapUnit[] {
  return filter === "todas" ? units : units.filter((u) => u.unidade.tipo === filter);
}

/** Cor de cada categoria (variável CSS, muda com o tema). "todas" usa a cor da marca. */
export const CATEGORY_COLOR: Record<MapFilter, string> = {
  todas: "var(--brand)",
  usf: "var(--cat-usf)",
  upa: "var(--cat-upa)",
  hospital: "var(--cat-hospital)",
};
