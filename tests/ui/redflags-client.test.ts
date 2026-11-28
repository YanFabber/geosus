import { describe, expect, it } from "vitest";
import { detectAlarm, normalizeForAlarm } from "../../src/lib/ui/redflags-client";

describe("detectAlarm: casos de docs/triage-test-cases.md", () => {
  it("caso 1: dor no peito que desce pro braço", () => {
    const hit = detectAlarm("Tô com uma dor forte no peito que desce pro braço esquerdo e tô suando frio");
    expect(hit?.sinal).toBe("Dor ou aperto no peito");
  });

  it("caso 2: boca torta e fala enrolada", () => {
    expect(detectAlarm("Minha mãe tá com a boca torta e a fala enrolada desde agora há pouco")).not.toBeNull();
  });

  it("caso 3: convulsão (se debatendo, olho revirado)", () => {
    expect(detectAlarm("Meu filho de 2 anos tá se debatendo com o olho revirado")?.sinal).toBe("Convulsão");
  });

  it("não dispara nos casos 4 a 10", () => {
    const relatos = [
      "Tô com nariz escorrendo e garganta arranhando faz dois dias, sem febre",
      "Preciso renovar a receita do remédio de pressão, acabou ontem",
      "Cortei a mão com faca na cozinha, o corte é fundo mas parou de sangrar",
      "Febre de 39 há 3 dias, dor no corpo e atrás dos olhos",
      "Torci o tornozelo jogando bola, inchou e não consigo pisar",
      "Dor de barriga desde ontem, agora mais do lado direito embaixo",
      "Tô com dor de cabeça faz 3 dias, não passa com dipirona",
    ];
    for (const relato of relatos) expect(detectAlarm(relato)).toBeNull();
  });

  it("variante do caso 10: a pior dor de cabeça da vida escala", () => {
    expect(detectAlarm("começou de repente, a pior da vida")).not.toBeNull();
    expect(detectAlarm("é a pior dor de cabeça da vida")).not.toBeNull();
  });
});

describe("detectAlarm: outros sinais", () => {
  it("cobra e saúde mental", () => {
    expect(detectAlarm("fui picado por uma cobra")?.sinal).toBe("Picada de cobra ou escorpião");
    expect(detectAlarm("quero me matar")?.sinal).toContain("matar");
    expect(detectAlarm("pensando em suicídio")?.sinal).toContain("matar");
  });

  it("escala mesmo com negação, de propósito", () => {
    expect(detectAlarm("não é dor no peito, é nas costas")).not.toBeNull();
  });

  it("resposta de pergunta: 'ele desmaiou'", () => {
    expect(detectAlarm("ele desmaiou")?.sinal).toBe("Desmaio ou pessoa que não acorda");
  });

  it("ignora acento e caixa", () => {
    expect(detectAlarm("PRESSÃO NO PEITO")).not.toBeNull();
    expect(detectAlarm("sem ar condicionado em casa")).toBeNull();
  });
});

describe("normalizeForAlarm", () => {
  it("remove acento, pontuação e espaços repetidos", () => {
    expect(normalizeForAlarm("  Dor,  no  PEITO! ")).toBe("dor no peito");
  });
});
