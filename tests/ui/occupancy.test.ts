import { describe, expect, it } from "vitest";
import {
  agoLabel,
  careTimeLine,
  type Lotacao,
  MAX_DETOUR_KM,
  NO_OCCUPANCY_LINE,
  occupancyLine,
  occupancyOf,
  preferLessCrowded,
  saveOccupancy,
} from "@/lib/ui/occupancy";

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

  it("id da oferta e id da unidade dão a mesma lotação", () => {
    const store = memoryStore();
    saveOccupancy(store, "upa-oceania", "lotado", T0);
    expect(occupancyOf("upa-oceania:upa", store, T0)).toMatchObject({ nivel: "lotado", simulacao: false });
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

describe("preferLessCrowded", () => {
  const card = (id: string, distanciaKm: number, abertaAgora = true) => ({ unidade: { id }, distanciaKm, abertaAgora });
  const levels = (m: Record<string, Lotacao>) => (id: string) => m[id] ?? null;

  it("promove a alternativa menos cheia dentro do desvio máximo", () => {
    const out = preferLessCrowded([card("a", 2.1), card("b", 6.8)], levels({ a: "lotado", b: "moderado" }));
    expect(out.cards.map((c) => c.unidade.id)).toEqual(["b", "a"]);
    expect(out.promovida).toBe("b");
  });

  it("mantém a mais próxima se o desvio passa do máximo", () => {
    const out = preferLessCrowded([card("a", 2), card("b", 2 + MAX_DETOUR_KM + 0.1)], levels({ a: "lotado", b: "tranquilo" }));
    expect(out.promovida).toBeNull();
  });

  it("não troca sem lotação conhecida, com lotação igual ou para unidade fechada", () => {
    expect(preferLessCrowded([card("a", 1), card("b", 2)], levels({ b: "tranquilo" })).promovida).toBeNull();
    expect(preferLessCrowded([card("a", 1), card("b", 2)], levels({ a: "lotado" })).promovida).toBeNull();
    expect(preferLessCrowded([card("a", 1), card("b", 2)], levels({ a: "moderado", b: "moderado" })).promovida).toBeNull();
    expect(preferLessCrowded([card("a", 1), card("b", 2, false)], levels({ a: "lotado", b: "tranquilo" })).promovida).toBeNull();
  });
});

describe("careTimeLine", () => {
  it("formata o tempo estimado", () => {
    expect(careTimeLine("lotado", "upa")).toBe("Tempo estimado de atendimento: cerca de 3 h");
    expect(careTimeLine("tranquilo", "usf")).toBe("Tempo estimado de atendimento: cerca de 25 min");
  });
});
