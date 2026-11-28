import { describe, expect, it } from "vitest";
import {
  levelFromOfficialWait,
  officialReading,
  parseOfficialFeed,
  simulatedOfficialFeed,
  simulatedOfficialReading,
} from "../../src/lib/ui/lotacao-oficial-sim";
import { occupancyOf } from "../../src/lib/ui/occupancy";

const T0 = 1_800_000_000_000;
const MIN = 60_000;

describe("levelFromOfficialWait", () => {
  it("classifica pela espera média: menos de 30 min, até 2 h, 2 h ou mais", () => {
    expect([0, 29].map(levelFromOfficialWait)).toEqual(["tranquilo", "tranquilo"]);
    expect([30, 119].map(levelFromOfficialWait)).toEqual(["moderado", "moderado"]);
    expect([120, 400].map(levelFromOfficialWait)).toEqual(["lotado", "lotado"]);
  });
});

describe("parseOfficialFeed", () => {
  const entry = { unidadeId: "upa-x", atualizadoEm: new Date(T0).toISOString(), aguardando: 12, esperaMediaMin: 45 };

  it("aceita o formato esperado", () => {
    expect(parseOfficialFeed({ unidades: [entry] })).toEqual([entry]);
  });

  it("recusa formato inesperado em vez de inventar dado", () => {
    expect(parseOfficialFeed(null)).toBeNull();
    expect(parseOfficialFeed({ unidades: "x" })).toBeNull();
    expect(parseOfficialFeed({ unidades: [{ ...entry, esperaMediaMin: "45" }] })).toBeNull();
    expect(parseOfficialFeed({ unidades: [{ ...entry, atualizadoEm: "ontem" }] })).toBeNull();
    expect(parseOfficialFeed({ unidades: [{ ...entry, aguardando: -1 }] })).toBeNull();
  });
});

describe("officialReading", () => {
  it("vira leitura de lotação com a idade do dado", () => {
    const entry = { unidadeId: "upa-x", atualizadoEm: new Date(T0 - 7 * MIN).toISOString(), aguardando: 30, esperaMediaMin: 150 };
    expect(officialReading(entry, T0, true)).toEqual({
      fonte: "oficial",
      nivel: "lotado",
      minutosAtras: 7,
      simulacao: true,
      amostra: 30,
    });
  });
});

describe("simulação da secretaria", () => {
  const IDS = ["upa-bancarios", "upa-valentina", "usf-colibris-i", "upa-oceania:upa"];
  const empty = { getItem: () => null, setItem: () => undefined };

  it("o feed simulado passa pelo mesmo leitor que um feed real passaria", () => {
    const feed = simulatedOfficialFeed(IDS, T0);
    expect(feed.unidades).toHaveLength(IDS.length);
    expect(parseOfficialFeed(JSON.parse(JSON.stringify(feed)))).toEqual(feed.unidades);
  });

  it("toda leitura simulada é marcada como simulação e tem poucos minutos", () => {
    for (const id of IDS) {
      const reading = simulatedOfficialReading(id, T0);
      expect(reading).toMatchObject({ fonte: "oficial", simulacao: true });
      expect(reading?.minutosAtras).toBeGreaterThanOrEqual(3);
      expect(reading?.minutosAtras).toBeLessThanOrEqual(8);
    }
  });

  it("conta a mesma história da simulação da equipe (a demo não muda de nível ao trocar de fonte)", () => {
    for (const id of IDS) {
      expect(simulatedOfficialReading(id, T0)?.nivel).toBe(occupancyOf(id, empty, T0)?.nivel);
    }
  });

  it("unidade desconhecida fica fora do feed e não tem leitura", () => {
    expect(simulatedOfficialFeed(["nao-existe"], T0).unidades).toEqual([]);
    expect(simulatedOfficialReading("nao-existe", T0)).toBeNull();
  });
});
