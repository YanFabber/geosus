import { describe, expect, it } from "vitest";
import { mockSummary, mockTriage, mockUnits } from "../../src/lib/ui/mocks";

describe("mockTriage", () => {
  it("caso 4 (resfriado, 'sem febre') pergunta se há febre e termina em USF", () => {
    const relato = "Tô com nariz escorrendo e garganta arranhando faz dois dias, sem febre";
    const primeira = mockTriage({ relato, turnos: [] });
    expect(primeira).toMatchObject({ tipo: "pergunta", pergunta: "Está com febre?" });
    const fim = mockTriage({ relato, turnos: [{ pergunta: "Está com febre?", resposta: "Não" }] });
    expect(fim).toMatchObject({ tipo: "resultado", urgencia: "nao_urgente", servico: "usf" });
  });

  it("caso 7 (febre) faz 2 perguntas e termina em UPA", () => {
    const relato = "Febre de 39 há 3 dias, dor no corpo e atrás dos olhos";
    const t1 = { pergunta: "Tem manchas na pele ou sangramento?", resposta: "Não" };
    const t2 = { pergunta: "Está conseguindo beber líquido?", resposta: "Pouco" };
    expect(mockTriage({ relato, turnos: [] }).tipo).toBe("pergunta");
    expect(mockTriage({ relato, turnos: [t1] }).tipo).toBe("pergunta");
    expect(mockTriage({ relato, turnos: [t1, t2] })).toMatchObject({ servico: "upa", urgencia: "urgente" });
  });

  it("relato desconhecido faz 1 pergunta genérica e escala para UPA", () => {
    const relato = "dor no joelho";
    expect(mockTriage({ relato, turnos: [] })).toMatchObject({ pergunta: "Há quanto tempo começou?" });
    const fim = mockTriage({ relato, turnos: [{ pergunta: "Há quanto tempo começou?", resposta: "Hoje" }] });
    expect(fim).toMatchObject({ urgencia: "urgente", servico: "upa" });
  });
});

describe("mockSummary", () => {
  it("usa o template do resumo local, no formato do api.md, marcado como demo", () => {
    const { resumo, demo } = mockSummary({
      relato: "febre há 3 dias",
      turnos: [{ pergunta: "Está conseguindo beber líquido?", resposta: "Pouco" }],
      urgencia: "urgente",
    });
    expect(demo).toBe(true);
    expect(resumo).toContain("Queixa principal: febre há 3 dias");
    expect(resumo).toContain("• Está conseguindo beber líquido? Pouco");
    expect(resumo).toContain("urgente (não é diagnóstico)");
  });
});

describe("mockUnits e horário", () => {
  // Recife é UTC-3: 13:00Z = 10:00 local. 28/11/2026 é sábado; 30/11/2026 é segunda.
  const SATURDAY_MORNING = new Date("2026-11-28T13:00:00Z");
  const MONDAY_MORNING = new Date("2026-11-30T13:00:00Z");
  const MONDAY_17H = new Date("2026-11-30T20:00:00Z");

  it("USF aberta na segunda de manhã", () => {
    const result = mockUnits("usf", MONDAY_MORNING);
    expect(result.unidade.tipo).toBe("usf");
    expect(result.abertaAgora).toBe(true);
  });

  it("USF fechada no sábado ou depois das 16h vira UPA com aviso", () => {
    for (const now of [SATURDAY_MORNING, MONDAY_17H]) {
      const result = mockUnits("usf", now);
      expect(result.unidade.tipo).toBe("upa");
      expect(result.fallback).toBe("Nenhuma USF aberta agora; indicamos a UPA.");
    }
  });

  it("UPA e hospital seguem abertos 24h", () => {
    expect(mockUnits("upa", SATURDAY_MORNING).fallback).toBeUndefined();
    expect(mockUnits("hospital", SATURDAY_MORNING).abertaAgora).toBe(true);
  });
});

describe("mockUnits", () => {
  it("mapeia pediatria e maternidade para hospital e samu para UPA", () => {
    expect(mockUnits("pediatria").unidade.tipo).toBe("hospital");
    expect(mockUnits("maternidade").unidade.tipo).toBe("hospital");
    expect(mockUnits("samu").unidade.tipo).toBe("upa");
    expect(mockUnits("usf").alternativas).toHaveLength(1);
  });
});
