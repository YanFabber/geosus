import { describe, expect, it } from "vitest";
import { UNSURE_OPTION, nextRoute, withUnsureOption } from "../../src/lib/ui/options";

describe("withUnsureOption", () => {
  it("acrescenta 'Não tenho certeza' por último", () => {
    expect(withUnsureOption(["Sim", "Não"])).toEqual(["Sim", "Não", UNSURE_OPTION]);
  });

  it("não duplica quando a IA já mandou a opção", () => {
    expect(withUnsureOption(["Sim", "não tenho certeza"])).toEqual(["Sim", UNSURE_OPTION]);
  });

  it("funciona sem opções (só resposta livre)", () => {
    expect(withUnsureOption(undefined)).toEqual([UNSURE_OPTION]);
  });
});

describe("nextRoute", () => {
  it("encaminha cada tipo de resposta", () => {
    expect(nextRoute({ tipo: "alarme", motivo: "m", sinal: "s" })).toBe("/alarme");
    expect(nextRoute({ tipo: "pergunta", pergunta: "?" })).toBe("/triagem");
    const resultado = { tipo: "resultado", justificativa: "j", demo: false } as const;
    expect(nextRoute({ ...resultado, urgencia: "urgente", servico: "upa" })).toBe("/resultado");
  });

  it("nunca rebaixa emergência ou SAMU", () => {
    const resultado = { tipo: "resultado", justificativa: "j", demo: false } as const;
    expect(nextRoute({ ...resultado, urgencia: "emergencia", servico: "hospital" })).toBe("/alarme");
    expect(nextRoute({ ...resultado, urgencia: "urgente", servico: "samu" })).toBe("/alarme");
  });
});
