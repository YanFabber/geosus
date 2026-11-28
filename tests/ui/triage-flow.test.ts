import { describe, expect, it } from "vitest";
import type { ApiResult, TriageRequest, TriageResponse } from "../../src/lib/ui/contracts";
import { postTriage } from "../../src/lib/ui/api-client";
import { alarmTextOf, evaluateTriage, isMockStep } from "../../src/lib/ui/triage-flow";
import { FakeFetch } from "./fakes";

class FakeTriagePost {
  calls: TriageRequest[] = [];

  constructor(private readonly reply: ApiResult<TriageResponse>) {}

  readonly post = async (req: TriageRequest): Promise<ApiResult<TriageResponse>> => {
    this.calls.push(req);
    return this.reply;
  };
}

describe("evaluateTriage", () => {
  it("sinal de alarme no relato vai para /alarme sem chamar a rede", async () => {
    const fake = new FakeTriagePost({ value: { tipo: "pergunta", pergunta: "?" }, source: "api" });
    const out = await evaluateTriage({ relato: "dor forte no peito", turnos: [] }, fake.post);
    expect(out.route).toBe("/alarme");
    expect(out.patch.alarme?.sinal).toBe("Dor ou aperto no peito");
    expect(fake.calls).toHaveLength(0);
  });

  it("sinal de alarme numa resposta também escala", async () => {
    const fake = new FakeTriagePost({ value: { tipo: "pergunta", pergunta: "?" }, source: "api" });
    const turnos = [{ pergunta: "Como ele está?", resposta: "ele desmaiou" }];
    const out = await evaluateTriage({ relato: "febre alta", turnos }, fake.post);
    expect(out.route).toBe("/alarme");
    expect(out.patch.turnos).toEqual(turnos);
  });

  it("pergunta do servidor vai para /triagem e limpa o resto", async () => {
    const pergunta: TriageResponse = { tipo: "pergunta", pergunta: "Tem febre?", opcoes: ["Sim", "Não"] };
    const fake = new FakeTriagePost({ value: pergunta, source: "mock" });
    const out = await evaluateTriage({ relato: "nariz escorrendo", turnos: [] }, fake.post);
    expect(out.route).toBe("/triagem");
    expect(out.patch).toMatchObject({ pergunta, resultado: null, alarme: null, source: "mock" });
  });

  it("resultado de emergência vira alarme (nunca rebaixa)", async () => {
    const value = {
      tipo: "resultado", urgencia: "emergencia", servico: "samu", justificativa: "Pode ser grave.", demo: true,
    } as const;
    const out = await evaluateTriage({ relato: "tontura", turnos: [] }, new FakeTriagePost({ value, source: "api" }).post);
    expect(out.route).toBe("/alarme");
    expect(out.patch.alarme?.motivo).toBe("Pode ser grave.");
    expect(out.patch.resultado).toBeNull();
  });

  it("resultado comum vai para /resultado e guarda demo", async () => {
    const value = {
      tipo: "resultado", urgencia: "urgente", servico: "upa", justificativa: "Avaliar hoje.", demo: true,
    } as const;
    const out = await evaluateTriage({ relato: "febre", turnos: [] }, new FakeTriagePost({ value, source: "api" }).post);
    expect(out.route).toBe("/resultado");
    expect(out.patch).toMatchObject({ resultado: value, demo: true, relato: "febre" });
  });
});

describe("alarmTextOf", () => {
  it("usa relato e respostas, nunca as perguntas", () => {
    const text = alarmTextOf({
      relato: "febre",
      turnos: [{ pergunta: "Tem sangramento?", resposta: "Não" }],
    });
    expect(text).toContain("febre");
    expect(text).toContain("Não");
    expect(text).not.toContain("sangramento");
  });
});

describe("faixa de dados de exemplo na triagem", () => {
  const post = (fake: FakeFetch) => (req: TriageRequest) => postTriage(req, fake.fetch);

  it("rota ainda inexistente (404 sem JSON) grava source mock e a tela avisa", async () => {
    const out = await evaluateTriage({ relato: "nariz escorrendo", turnos: [] }, post(new FakeFetch().replyHtml(404)));
    expect(out.route).toBe("/triagem");
    expect(out.patch.source).toBe("mock");
    expect(isMockStep({ source: out.patch.source ?? "api" })).toBe(true);
  });

  it("resposta real da API não mostra a faixa", async () => {
    const body = { tipo: "pergunta", pergunta: "Tem febre?", opcoes: ["Sim", "Não"] };
    const out = await evaluateTriage({ relato: "nariz escorrendo", turnos: [] }, post(new FakeFetch().replyJson(200, body)));
    expect(isMockStep({ source: out.patch.source ?? "mock" })).toBe(false);
  });

  it("sem estado salvo não mostra a faixa", () => {
    expect(isMockStep(null)).toBe(false);
  });
});
