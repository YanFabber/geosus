import { describe, expect, it } from "vitest";
import {
  SAFE_TRIAGE_FALLBACK,
  postSummary,
  postTriage,
} from "../../src/lib/ui/api-client";
import type { SummaryRequest } from "../../src/lib/ui/contracts";
import { FakeFetch } from "./fakes";

const REQ = { relato: "febre de 39 há 3 dias", turnos: [] };

describe("postTriage", () => {
  it("devolve a resposta da API quando o JSON é válido", async () => {
    const body = { tipo: "pergunta", pergunta: "Tem febre?", opcoes: ["Sim", "Não"] };
    const fake = new FakeFetch().replyJson(200, body);
    const result = await postTriage(REQ, fake.fetch);
    expect(result).toEqual({ value: body, source: "api" });
    expect(fake.calls[0].url).toBe("/api/triage");
  });

  it("usa o mock quando a rota não existe (404 sem JSON)", async () => {
    const result = await postTriage(REQ, new FakeFetch().replyHtml(404).fetch);
    expect(result.source).toBe("mock");
    expect(result.value.tipo).toBe("pergunta");
  });

  it("vira UPA segura em 500, JSON inválido, formato errado e erro de rede", async () => {
    const cases = [
      new FakeFetch().replyJson(500, { erro: "x" }),
      new FakeFetch().replyBrokenJson(200),
      new FakeFetch().replyJson(200, { tipo: "resultado", urgencia: "baixa" }),
      new FakeFetch().replyError(new Error("offline")),
      new FakeFetch().replyJson(404, { erro: "x" }),
    ];
    for (const fake of cases) {
      const result = await postTriage(REQ, fake.fetch);
      expect(result).toEqual({ value: SAFE_TRIAGE_FALLBACK, source: "fallback_seguro" });
    }
  });
});

describe("postSummary", () => {
  const req: SummaryRequest = { relato: "febre", turnos: [], urgencia: "urgente" };

  it("usa a API, o mock em 404 não-JSON e o template local nas falhas", async () => {
    const body = { resumo: "Queixa principal: febre", demo: false };
    expect(await postSummary(req, new FakeFetch().replyJson(200, body).fetch)).toEqual({ value: body, source: "api" });
    expect((await postSummary(req, new FakeFetch().replyHtml(404).fetch)).source).toBe("mock");
    const failed = await postSummary(req, new FakeFetch().replyJson(500, {}).fetch);
    expect(failed.source).toBe("fallback_seguro");
    expect(failed.value.resumo).toContain("febre");
  });
});
