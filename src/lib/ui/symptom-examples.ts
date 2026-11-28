/**
 * Exemplos tocáveis da home: escrevem o começo da frase para quem tem dificuldade de digitar.
 * São só queixas comuns de baixa complexidade; nenhum pode disparar sinal de alarme sozinho
 * (tests/ui/symptom-examples.test.ts), para não "sugerir" gravidade nem diagnóstico.
 *
 * Exemplo: startRelato("", SYMPTOM_EXAMPLES[0]) === "Estou com febre há "
 */
export interface SymptomExample {
  label: string;
  starter: string;
}

export const SYMPTOM_EXAMPLES: readonly SymptomExample[] = [
  { label: "Febre", starter: "Estou com febre há " },
  { label: "Tosse ou gripe", starter: "Estou com tosse e nariz escorrendo há " },
  { label: "Dor de barriga", starter: "Estou com dor de barriga há " },
  { label: "Criança doente", starter: "Meu filho está com " },
];

/** Texto do campo depois de tocar num exemplo. Só preenche campo vazio; nunca apaga o que a pessoa escreveu. */
export function startRelato(current: string, example: SymptomExample): string {
  return current.trim() === "" ? example.starter : current;
}
