import { describe, expect, it } from "vitest";
import { buildLocalSummary } from "../../src/lib/ui/summary-fallback";

describe("buildLocalSummary", () => {
  it("segue o formato do api.md com início vindo das respostas", () => {
    const { resumo } = buildLocalSummary({
      relato: "Febre de 39 e dor no corpo",
      turnos: [
        { pergunta: "Há quanto tempo começou?", resposta: "Há 1 a 3 dias" },
        { pergunta: "Está conseguindo beber líquido?", resposta: "Pouco" },
      ],
      urgencia: "urgente",
    });
    expect(resumo.split("\n")).toEqual([
      "Queixa principal: Febre de 39 e dor no corpo",
      "Início: Há 1 a 3 dias",
      "Informações relatadas:",
      "• Está conseguindo beber líquido? Pouco",
      "Classificação sugerida pelo app: urgente (não é diagnóstico)",
    ]);
  });

  it("sem respostas, não inventa informação", () => {
    const { resumo } = buildLocalSummary({ relato: "dor de garganta", turnos: [], urgencia: "nao_urgente" });
    expect(resumo).toContain("Início: não informado");
    expect(resumo).toContain("• Nada além do que está na queixa principal.");
    expect(resumo).toContain("não urgente (não é diagnóstico)");
  });

  it("achata quebras de linha e corta relato enorme", () => {
    const { resumo } = buildLocalSummary({
      relato: `dor\n\n  forte ${"a".repeat(400)}`,
      turnos: [],
      urgencia: "urgente",
    });
    const first = resumo.split("\n")[0];
    expect(first.startsWith("Queixa principal: dor forte ")).toBe(true);
    expect(first.endsWith("…")).toBe(true);
    expect(first.length).toBeLessThan(310);
  });

  it("não é marcado como resposta de IA", () => {
    expect(buildLocalSummary({ relato: "tosse", turnos: [], urgencia: "urgente" }).demo).toBe(false);
  });
});
