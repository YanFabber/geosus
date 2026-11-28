import { describe, expect, it } from "vitest";
import {
  levelFromOfficialWait,
  lowRiskMaxWaitMin,
  officialReading,
  parseOfficialFeed,
  simulatedOfficialFeed,
  simulatedOfficialReading,
} from "../../src/lib/ui/lotacao-oficial-sim";
import { occupancyOf } from "../../src/lib/ui/occupancy";

const T0 = 1_800_000_000_000;
const MIN = 60_000;

const entryAt = (minutesAgo: number, verdeMax: number | null, azulMax: number | null = 10) => ({
  unidadeId: "upa-x",
  atualizadoEm: new Date(T0 - minutesAgo * MIN).toISOString(),
  pacientesNaUnidade: 40,
  porCor: [
    { cor: "azul" as const, aguardando: 4, tempoMaxMin: azulMax },
    { cor: "verde" as const, aguardando: 12, tempoMaxMin: verdeMax },
    { cor: "amarelo" as const, aguardando: 5, tempoMaxMin: 400 },
    { cor: "vermelho" as const, aguardando: 0, tempoMaxMin: null },
  ],
});

describe("levelFromOfficialWait", () => {
  it("classifica pelo tempo máximo de espera: menos de 1 h, até 3 h, 3 h ou mais", () => {
    expect([0, 59].map(levelFromOfficialWait)).toEqual(["tranquilo", "tranquilo"]);
    expect([60, 179].map(levelFromOfficialWait)).toEqual(["moderado", "moderado"]);
    expect([180, 900].map(levelFromOfficialWait)).toEqual(["lotado", "lotado"]);
  });
});

describe("lowRiskMaxWaitMin", () => {
  it("olha só azul e verde (os casos que o app orienta), não amarelo nem vermelho", () => {
    expect(lowRiskMaxWaitMin(entryAt(5, 90, 130))).toBe(130);
    expect(lowRiskMaxWaitMin(entryAt(5, 90))).toBe(90);
  });

  it("fila vazia nessas cores conta como zero", () => {
    expect(lowRiskMaxWaitMin(entryAt(5, null, null))).toBe(0);
  });
});

describe("parseOfficialFeed", () => {
  const entry = entryAt(5, 45);

  it("aceita o formato do painel", () => {
    expect(parseOfficialFeed({ unidades: [entry] })).toEqual([entry]);
  });

  it("recusa formato inesperado em vez de inventar dado", () => {
    expect(parseOfficialFeed(null)).toBeNull();
    expect(parseOfficialFeed({ unidades: "x" })).toBeNull();
    expect(parseOfficialFeed({ unidades: [{ ...entry, atualizadoEm: "ontem" }] })).toBeNull();
    expect(parseOfficialFeed({ unidades: [{ ...entry, pacientesNaUnidade: -1 }] })).toBeNull();
    expect(parseOfficialFeed({ unidades: [{ ...entry, porCor: [{ cor: "roxo", aguardando: 1, tempoMaxMin: 5 }] }] })).toBeNull();
    expect(parseOfficialFeed({ unidades: [{ ...entry, porCor: [{ cor: "verde", aguardando: 1, tempoMaxMin: "01:10:00" }] }] })).toBeNull();
  });
});

describe("officialReading", () => {
  it("vira leitura de lotação com a idade do dado e o total aguardando", () => {
    expect(officialReading(entryAt(7, 200), T0, true)).toEqual({
      fonte: "oficial",
      nivel: "lotado",
      minutosAtras: 7,
      simulacao: true,
      amostra: 21,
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
