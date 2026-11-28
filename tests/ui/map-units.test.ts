import { describe, expect, it } from "vitest";
import { collectUnits, filterUnits } from "@/lib/ui/map-units";
import { MOCK_UNITS } from "@/lib/ui/mocks";

describe("map-units", () => {
  const all = collectUnits([MOCK_UNITS.upa, MOCK_UNITS.usf, MOCK_UNITS.hospital, MOCK_UNITS.upa]);

  it("junta principal e alternativas sem repetir, da mais perto para a mais longe", () => {
    expect(all).toHaveLength(5);
    expect(new Set(all.map((u) => u.unidade.id)).size).toBe(5);
    const km = all.map((u) => u.distanciaKm);
    expect(km).toEqual([...km].sort((a, b) => a - b));
  });

  it("filtra por tipo", () => {
    expect(filterUnits(all, "upa").every((u) => u.unidade.tipo === "upa")).toBe(true);
    expect(filterUnits(all, "upa")).toHaveLength(2);
    expect(filterUnits(all, "todas")).toHaveLength(5);
  });
});
