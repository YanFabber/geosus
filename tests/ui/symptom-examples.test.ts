import { describe, expect, it } from "vitest";
import { detectAlarm } from "../../src/lib/ui/redflags-client";
import { SYMPTOM_EXAMPLES, startRelato } from "../../src/lib/ui/symptom-examples";

describe("SYMPTOM_EXAMPLES", () => {
  it("nenhum começo de frase dispara sinal de alarme", () => {
    for (const example of SYMPTOM_EXAMPLES) {
      expect(detectAlarm(example.starter)).toBeNull();
    }
  });

  it("cada exemplo termina com espaço para a pessoa continuar escrevendo", () => {
    for (const example of SYMPTOM_EXAMPLES) {
      expect(example.starter.endsWith(" ")).toBe(true);
    }
  });
});

describe("startRelato", () => {
  it("preenche o campo vazio com o começo da frase", () => {
    expect(startRelato("", SYMPTOM_EXAMPLES[0])).toBe("Estou com febre há ");
    expect(startRelato("   ", SYMPTOM_EXAMPLES[2])).toBe("Estou com dor de barriga há ");
  });

  it("nunca apaga o que a pessoa já escreveu", () => {
    expect(startRelato("dor no ouvido", SYMPTOM_EXAMPLES[0])).toBe("dor no ouvido");
  });
});
