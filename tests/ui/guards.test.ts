import { describe, expect, it } from "vitest";
import {
  isQueueStatus,
  isSummaryResponse,
  isTriageResponse,
  isUnitsResponse,
} from "../../src/lib/ui/guards";
import { MOCK_QUEUE, MOCK_UNITS } from "../../src/lib/ui/mocks";

describe("isTriageResponse", () => {
  it("aceita alarme, pergunta e resultado válidos", () => {
    expect(isTriageResponse({ tipo: "alarme", motivo: "Dor no peito", sinal: "dor no peito" })).toBe(true);
    expect(isTriageResponse({ tipo: "pergunta", pergunta: "Tem febre?", opcoes: ["Sim", "Não"] })).toBe(true);
    expect(isTriageResponse({ tipo: "pergunta", pergunta: "Tem febre?" })).toBe(true);
    expect(
      isTriageResponse({
        tipo: "resultado",
        urgencia: "urgente",
        servico: "upa",
        justificativa: "Precisa de avaliação hoje.",
        demo: false,
      }),
    ).toBe(true);
  });

  it("rejeita resultado com urgência ou serviço fora do contrato", () => {
    const base = { tipo: "resultado", justificativa: "x", demo: false };
    expect(isTriageResponse({ ...base, urgencia: "grave", servico: "upa" })).toBe(false);
    expect(isTriageResponse({ ...base, urgencia: "urgente", servico: "clinica" })).toBe(false);
    expect(isTriageResponse({ ...base, urgencia: "urgente" })).toBe(false);
  });

  it("rejeita pergunta vazia, opções que não são texto e valores que não são objeto", () => {
    expect(isTriageResponse({ tipo: "pergunta", pergunta: "  " })).toBe(false);
    expect(isTriageResponse({ tipo: "pergunta", pergunta: "ok?", opcoes: [1, 2] })).toBe(false);
    expect(isTriageResponse({ tipo: "desconhecido" })).toBe(false);
    expect(isTriageResponse(null)).toBe(false);
    expect(isTriageResponse("alarme")).toBe(false);
  });
});

describe("isUnitsResponse", () => {
  it("aceita o mock e rejeita campos faltando", () => {
    expect(isUnitsResponse(MOCK_UNITS.upa)).toBe(true);
    expect(isUnitsResponse({ ...MOCK_UNITS.upa, distanciaKm: "2" })).toBe(false);
    expect(isUnitsResponse({ ...MOCK_UNITS.upa, comoChegarUrl: undefined })).toBe(false);
    expect(isUnitsResponse({ ...MOCK_UNITS.upa, alternativas: [{}] })).toBe(false);
  });
});

describe("isQueueStatus", () => {
  it("aceita os três estados", () => {
    expect(isQueueStatus(MOCK_QUEUE)).toBe(true);
    expect(isQueueStatus({ estado: "historico", nivel: "curta", simulacao: false })).toBe(true);
    expect(isQueueStatus({ estado: "indisponivel" })).toBe(true);
  });

  it("rejeita nível inválido e recente sem contagem", () => {
    expect(isQueueStatus({ estado: "recente", nivel: "enorme", relatos: 1, simulacao: true })).toBe(false);
    expect(isQueueStatus({ estado: "recente", nivel: "media", simulacao: true })).toBe(false);
    expect(isQueueStatus({ estado: "outro" })).toBe(false);
  });
});

describe("isSummaryResponse", () => {
  it("exige resumo e demo", () => {
    expect(isSummaryResponse({ resumo: "Queixa principal: febre", demo: true })).toBe(true);
    expect(isSummaryResponse({ resumo: "", demo: true })).toBe(false);
    expect(isSummaryResponse({ resumo: "x" })).toBe(false);
  });
});
