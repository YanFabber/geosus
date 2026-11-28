import { describe, expect, it } from "vitest";
import { fallbackHospitalLine, formatKm, isMentalHealthSignal } from "../../src/lib/ui/alarm-copy";

describe("isMentalHealthSignal", () => {
  it("reconhece os sinais de saúde mental, com ou sem acento", () => {
    expect(isMentalHealthSignal("Pensamento de se matar")).toBe(true);
    expect(isMentalHealthSignal("Risco de suicídio")).toBe(true);
    expect(isMentalHealthSignal("Saúde mental")).toBe(true);
  });

  it("ignora outros sinais e vazio", () => {
    expect(isMentalHealthSignal("Dor ou aperto no peito")).toBe(false);
    expect(isMentalHealthSignal(null)).toBe(false);
    expect(isMentalHealthSignal("")).toBe(false);
  });
});

describe("textos do plano B", () => {
  it("formata a distância com vírgula", () => {
    expect(formatKm(2.1)).toBe("2,1 km");
    expect(formatKm(12)).toBe("12,0 km");
  });

  it("cita o hospital quando há origem e a frase genérica quando não há", () => {
    expect(fallbackHospitalLine({ nome: "Hospital X", distanciaKm: 3.5 })).toBe(
      "Se não conseguir ligar, vá ao Hospital X, a 3,5 km.",
    );
    expect(fallbackHospitalLine(null)).toBe("Se não conseguir ligar, vá à UPA ou ao hospital mais perto.");
  });
});
