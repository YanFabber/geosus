import { describe, expect, it } from "vitest";
import {
  MIN_STAYS_TO_PUBLISH,
  levelFromStays,
  medianStayMinutes,
  presenceReading,
  simulatedPresenceReading,
  stayMinutes,
  type UnitStay,
} from "../../src/lib/ui/presenca-unidade";

const T0 = 1_800_000_000_000;
const MIN = 60_000;

/** Permanência que terminou `endedAgo` minutos atrás e durou `minutes`. */
const stay = (minutes: number, endedAgo = 10): UnitStay => ({
  chegada: T0 - (endedAgo + minutes) * MIN,
  saida: T0 - endedAgo * MIN,
});
const stays = (...minutes: number[]): UnitStay[] => minutes.map((m) => stay(m));

describe("stayMinutes", () => {
  it("é o tempo entre chegar e sair", () => {
    expect(stayMinutes(stay(95))).toBe(95);
  });

  it("recusa saída antes da chegada e permanência curta ou longa demais para ser atendimento", () => {
    expect(stayMinutes({ chegada: T0, saida: T0 - MIN })).toBeNull();
    expect(stayMinutes(stay(4))).toBeNull(); // passou na porta
    expect(stayMinutes(stay(13 * 60))).toBeNull(); // plantão, internação ou aparelho esquecido
  });
});

describe("medianStayMinutes", () => {
  it("usa a mediana, que um valor extremo não puxa", () => {
    expect(medianStayMinutes(stays(20, 30, 40, 50, 600))).toBe(40);
    expect(medianStayMinutes(stays(20, 40))).toBe(30);
    expect(medianStayMinutes([])).toBeNull();
  });
});

describe("levelFromStays", () => {
  it("classifica pela permanência mediana: menos de 45 min, até 2 h, 2 h ou mais", () => {
    expect(levelFromStays(stays(20, 25, 30, 35, 44))).toBe("tranquilo");
    expect(levelFromStays(stays(45, 60, 90, 100, 119))).toBe("moderado");
    expect(levelFromStays(stays(120, 150, 180, 200, 240))).toBe("lotado");
  });

  it("com poucas pessoas não publica nada (não expõe ninguém nem inventa estado)", () => {
    expect(MIN_STAYS_TO_PUBLISH).toBe(5);
    expect(levelFromStays(stays(30, 30, 30, 30))).toBeNull();
  });

  it("permanências inválidas não contam para o mínimo", () => {
    expect(levelFromStays([...stays(30, 30, 30, 30), stay(2)])).toBeNull();
  });
});

describe("presenceReading", () => {
  it("vira leitura com o número de pessoas e a idade da saída mais recente", () => {
    const list = [stay(50, 40), stay(60, 15), stay(70, 90), stay(80, 30), stay(90, 60)];
    expect(presenceReading(list, T0, false)).toEqual({
      fonte: "presenca",
      nivel: "moderado",
      minutosAtras: 15,
      simulacao: false,
      amostra: 5,
    });
  });

  it("sem gente suficiente não há leitura", () => {
    expect(presenceReading(stays(30, 40), T0, false)).toBeNull();
  });
});

describe("simulatedPresenceReading", () => {
  it("é sempre marcada como simulação e segue o nível simulado da unidade", () => {
    expect(simulatedPresenceReading("upa-bancarios", T0)).toMatchObject({ fonte: "presenca", nivel: "lotado", simulacao: true, amostra: 6 });
    expect(simulatedPresenceReading("usf-colibris-i", T0)).toMatchObject({ nivel: "tranquilo", simulacao: true });
    expect(simulatedPresenceReading("nao-existe", T0)).toBeNull();
  });
});
