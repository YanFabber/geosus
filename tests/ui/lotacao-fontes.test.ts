import { describe, expect, it } from "vitest";
import {
  OCCUPANCY_SOURCE_ORDER,
  SOURCE_MAX_AGE_MIN,
  pickOccupancy,
  sourcedOccupancyLine,
  sourcedOccupancyOf,
  type SourcedOccupancy,
} from "../../src/lib/ui/lotacao-fontes";
import { NO_OCCUPANCY_LINE, saveOccupancy } from "../../src/lib/ui/occupancy";

function memoryStore() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}

const T0 = 1_800_000_000_000;
const MIN = 60_000;

const reading = (over: Partial<SourcedOccupancy>): SourcedOccupancy => ({
  fonte: "equipe",
  nivel: "moderado",
  minutosAtras: 10,
  simulacao: false,
  ...over,
});

describe("pickOccupancy", () => {
  it("a ordem de confiança é secretaria, equipe da unidade, presença", () => {
    expect(OCCUPANCY_SOURCE_ORDER).toEqual(["oficial", "equipe", "presenca"]);
  });

  it("com as três fontes reais, vale a da secretaria", () => {
    const picked = pickOccupancy([
      reading({ fonte: "presenca", nivel: "tranquilo" }),
      reading({ fonte: "equipe", nivel: "moderado" }),
      reading({ fonte: "oficial", nivel: "lotado" }),
    ]);
    expect(picked).toMatchObject({ fonte: "oficial", nivel: "lotado" });
  });

  it("sem a secretaria vale a equipe; sem a equipe, a presença", () => {
    const presenca = reading({ fonte: "presenca", nivel: "tranquilo" });
    expect(pickOccupancy([presenca, reading({ fonte: "equipe" })])?.fonte).toBe("equipe");
    expect(pickOccupancy([presenca])?.fonte).toBe("presenca");
  });

  it("dado real vence simulação, mesmo de fonte menos confiável", () => {
    const picked = pickOccupancy([
      reading({ fonte: "oficial", nivel: "lotado", simulacao: true }),
      reading({ fonte: "equipe", nivel: "tranquilo", simulacao: false }),
    ]);
    expect(picked).toMatchObject({ fonte: "equipe", nivel: "tranquilo", simulacao: false });
  });

  it("leitura velha demais para a sua fonte não vale", () => {
    const stale = reading({ fonte: "oficial", minutosAtras: SOURCE_MAX_AGE_MIN.oficial + 1 });
    const fresh = reading({ fonte: "presenca", minutosAtras: SOURCE_MAX_AGE_MIN.presenca });
    expect(pickOccupancy([stale, fresh])?.fonte).toBe("presenca");
    expect(pickOccupancy([stale])).toBeNull();
  });

  it("na mesma fonte vale a leitura mais recente; sem leitura devolve null", () => {
    const picked = pickOccupancy([reading({ minutosAtras: 50, nivel: "lotado" }), reading({ minutosAtras: 5, nivel: "tranquilo" })]);
    expect(picked?.nivel).toBe("tranquilo");
    expect(pickOccupancy([])).toBeNull();
  });
});

describe("sourcedOccupancyLine", () => {
  it("diz de onde veio a informação", () => {
    expect(sourcedOccupancyLine(reading({ fonte: "oficial", nivel: "lotado", minutosAtras: 5 }))).toBe(
      "Lotação: Lotado · Secretaria de Saúde · há 5 min",
    );
    expect(sourcedOccupancyLine(reading({ fonte: "equipe", nivel: "moderado", minutosAtras: 40 }))).toBe(
      "Lotação: Moderado · informado pela unidade há 40 min",
    );
    expect(sourcedOccupancyLine(reading({ fonte: "presenca", nivel: "tranquilo", minutosAtras: 20, amostra: 8 }))).toBe(
      "Lotação: Tranquilo · estimada pela permanência de 8 pessoas · há 20 min",
    );
  });

  it("sem leitura, diz que não há informação recente", () => {
    expect(sourcedOccupancyLine(null)).toBe(NO_OCCUPANCY_LINE);
  });
});

describe("sourcedOccupancyOf", () => {
  it("na demo, sem resposta da equipe, mostra a secretaria simulada", () => {
    expect(sourcedOccupancyOf("upa-bancarios", memoryStore(), T0)).toMatchObject({
      fonte: "oficial",
      nivel: "lotado",
      simulacao: true,
    });
  });

  it("a resposta real da equipe vence as simulações", () => {
    const store = memoryStore();
    saveOccupancy(store, "upa-bancarios", "tranquilo", T0);
    expect(sourcedOccupancyOf("upa-bancarios", store, T0 + 10 * MIN)).toEqual({
      fonte: "equipe",
      nivel: "tranquilo",
      minutosAtras: 10,
      simulacao: false,
    });
  });

  it("resposta da equipe vencida (mais de 3 h) volta para a secretaria simulada", () => {
    const store = memoryStore();
    saveOccupancy(store, "upa-bancarios", "tranquilo", T0);
    expect(sourcedOccupancyOf("upa-bancarios", store, T0 + 181 * MIN)).toMatchObject({ fonte: "oficial", simulacao: true });
  });

  it("id da oferta e id da unidade dão a mesma leitura", () => {
    expect(sourcedOccupancyOf("upa-oceania:upa", memoryStore(), T0)).toEqual(sourcedOccupancyOf("upa-oceania", memoryStore(), T0));
  });

  it("unidade sem nenhuma fonte não tem lotação", () => {
    expect(sourcedOccupancyOf("nao-existe", memoryStore(), T0)).toBeNull();
  });
});
