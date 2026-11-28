import { describe, expect, it } from "vitest";
import type { FlowState, TriageResultado } from "../../src/lib/ui/contracts";
import { alarmFromResult, routeForFlow } from "../../src/lib/ui/result-route";

const EMPTY: FlowState = {
  relato: "tosse",
  turnos: [],
  pergunta: null,
  resultado: null,
  alarme: null,
  origem: null,
  source: "api",
  demo: false,
};

const UPA_RESULT: TriageResultado = {
  tipo: "resultado",
  urgencia: "urgente",
  servico: "upa",
  justificativa: "Precisa de avaliação hoje.",
  demo: true,
};

describe("routeForFlow", () => {
  it("sem estado volta ao início", () => {
    expect(routeForFlow(null)).toBe("inicio");
    expect(routeForFlow(EMPTY)).toBe("inicio");
  });

  it("resultado comum fica em /resultado", () => {
    expect(routeForFlow({ ...EMPTY, resultado: UPA_RESULT })).toBe("resultado");
  });

  it("emergência e SAMU vão para o alarme", () => {
    expect(routeForFlow({ ...EMPTY, resultado: { ...UPA_RESULT, urgencia: "emergencia" } })).toBe("alarme");
    expect(routeForFlow({ ...EMPTY, resultado: { ...UPA_RESULT, servico: "samu" } })).toBe("alarme");
  });

  it("alarme no estado vence qualquer resultado", () => {
    const alarme = { tipo: "alarme", motivo: "m", sinal: "s" } as const;
    expect(routeForFlow({ ...EMPTY, alarme, resultado: UPA_RESULT })).toBe("alarme");
  });
});

describe("alarmFromResult", () => {
  it("leva a justificativa como motivo", () => {
    expect(alarmFromResult(UPA_RESULT)).toEqual({
      tipo: "alarme",
      motivo: "Precisa de avaliação hoje.",
      sinal: "Precisa de avaliação hoje.",
    });
  });
});
