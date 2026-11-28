import { describe, expect, it } from "vitest";
import { agoLabel, NO_OCCUPANCY_LINE, occupancyLine, occupancyOf, saveOccupancy } from "@/lib/ui/occupancy";

function memoryStore() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}

const T0 = 1_800_000_000_000;
const MIN = 60_000;

describe("occupancy", () => {
  it("sem resposta da unidade, usa o valor simulado e marca como simulação", () => {
    expect(occupancyOf("upa-bancarios", memoryStore(), T0)).toMatchObject({ nivel: "lotado", simulacao: true });
  });

  it("unidade desconhecida não tem lotação", () => {
    expect(occupancyOf("nao-existe", memoryStore(), T0)).toBeNull();
    expect(occupancyLine(null)).toBe(NO_OCCUPANCY_LINE);
  });

  it("a resposta da unidade substitui a simulação", () => {
    const store = memoryStore();
    saveOccupancy(store, "upa-bancarios", "tranquilo", T0);
    expect(occupancyOf("upa-bancarios", store, T0 + 10 * MIN)).toEqual({
      nivel: "tranquilo",
      minutosAtras: 10,
      simulacao: false,
    });
  });

  it("resposta com mais de 3 horas não vale e não volta para a simulação", () => {
    const store = memoryStore();
    saveOccupancy(store, "upa-bancarios", "tranquilo", T0);
    expect(occupancyOf("upa-bancarios", store, T0 + 181 * MIN)).toBeNull();
  });

  it("armazenamento corrompido não quebra", () => {
    const store = memoryStore();
    store.setItem("geosus.lotacao.v1", "{nao-json");
    expect(occupancyOf("upa-bancarios", store, T0)?.simulacao).toBe(true);
  });

  it("formata o tempo", () => {
    expect([agoLabel(0), agoLabel(40), agoLabel(95), agoLabel(120)]).toEqual(["agora", "há 40 min", "há 1 h 35 min", "há 2 h"]);
    expect(occupancyLine({ nivel: "lotado", minutosAtras: 40, simulacao: true })).toBe(
      "Lotação: Lotado · informado pela unidade há 40 min",
    );
  });
});
