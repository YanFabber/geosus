import { describe, expect, it } from "vitest";
import {
  isSimulatedQueue,
  queueLevelLabel,
  queueLevelPeople,
  queueLine,
  shouldShowQueue,
  toServicoFila,
} from "../../src/lib/ui/queue-display";

describe("queueLevelLabel / queueLevelPeople", () => {
  it("mapeia curta/media/longa para texto e bonecos", () => {
    expect(queueLevelLabel("curta")).toBe("Pouca gente");
    expect(queueLevelLabel("media")).toBe("Normal");
    expect(queueLevelLabel("longa")).toBe("Muito cheia");
    expect([1, 2, 3]).toEqual(
      (["curta", "media", "longa"] as const).map(queueLevelPeople),
    );
  });
});

describe("queueLine", () => {
  it("recente mostra nível, nº de relatos e janela", () => {
    expect(queueLine({ estado: "recente", nivel: "media", relatos: 4, simulacao: true })).toBe(
      "Movimento: Normal · 4 relatos nos últimos 30 min",
    );
  });

  it("recente com poucos relatos avisa que há poucos dados", () => {
    expect(queueLine({ estado: "recente", nivel: "longa", relatos: 1, simulacao: false })).toBe(
      "Movimento: Muito cheia · 1 relato nos últimos 30 min (poucos dados)",
    );
  });

  it("histórico diz 'geralmente'", () => {
    expect(queueLine({ estado: "historico", nivel: "curta", simulacao: false })).toBe(
      "Movimento: geralmente pouca gente neste horário",
    );
  });

  it("indisponível não inventa dado", () => {
    expect(queueLine({ estado: "indisponivel" })).toBe(
      "Movimento: sem dados suficientes agora",
    );
  });
});

describe("isSimulatedQueue", () => {
  it("só marca quando há dado e ele é simulado", () => {
    expect(isSimulatedQueue({ estado: "recente", nivel: "media", relatos: 4, simulacao: true })).toBe(true);
    expect(isSimulatedQueue({ estado: "historico", nivel: "media", simulacao: false })).toBe(false);
    expect(isSimulatedQueue({ estado: "indisponivel" })).toBe(false);
  });
});

describe("toServicoFila", () => {
  it("usf, upa e hospital geral usam clínica geral", () => {
    expect(toServicoFila("usf", "geral")).toBe("clinica_geral");
    expect(toServicoFila("upa", "geral")).toBe("clinica_geral");
    expect(toServicoFila("hospital", "geral")).toBe("clinica_geral");
  });

  it("pediatria e maternidade têm fila própria", () => {
    expect(toServicoFila("pediatria", "pediatria")).toBe("pediatria");
    expect(toServicoFila("maternidade", "obstetricia")).toBe("obstetricia");
  });

  it("perfil trauma usa fila de trauma", () => {
    expect(toServicoFila("hospital", "trauma")).toBe("trauma");
  });
});

describe("shouldShowQueue", () => {
  it("mostra para unidade aberta e caso sem emergência", () => {
    expect(shouldShowQueue({ abertaAgora: true, urgencia: "urgente", servico: "upa" })).toBe(true);
  });

  it("nunca mostra para unidade fechada", () => {
    expect(shouldShowQueue({ abertaAgora: false, urgencia: "nao_urgente", servico: "usf" })).toBe(false);
  });

  it("nunca mostra para emergência ou SAMU", () => {
    expect(shouldShowQueue({ abertaAgora: true, urgencia: "emergencia", servico: "hospital" })).toBe(false);
    expect(shouldShowQueue({ abertaAgora: true, urgencia: "urgente", servico: "samu" })).toBe(false);
  });
});
