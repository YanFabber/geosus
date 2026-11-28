import { describe, expect, it } from "vitest";
import { mockTriage, mockUnits } from "../../src/lib/ui/mocks";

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

describe("mockUnits", () => {
  it("mapeia pediatria e maternidade para hospital e samu para UPA", () => {
    expect(mockUnits("pediatria").unidade.tipo).toBe("hospital");
    expect(mockUnits("maternidade").unidade.tipo).toBe("hospital");
    expect(mockUnits("samu").unidade.tipo).toBe("upa");
    expect(mockUnits("usf").alternativas).toHaveLength(1);
  });
});
