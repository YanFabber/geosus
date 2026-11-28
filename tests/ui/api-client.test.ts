import { describe, expect, it } from "vitest";
import {
  SAFE_TRIAGE_FALLBACK,
  UnitsLoadError,
  getQueue,
  getUnits,
  postQueueReport,
  postSummary,
  postTriage,
} from "../../src/lib/ui/api-client";
import type { SummaryRequest } from "../../src/lib/ui/contracts";
import { MOCK_QUEUE, MOCK_UNITS } from "../../src/lib/ui/mocks";
import { FakeFetch } from "./fakes";

const REQ = { relato: "febre de 39 há 3 dias", turnos: [] };
const ORIGEM = { tipo: "bairro", bairro: "Bancários" } as const;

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

describe("getUnits", () => {
  it("monta a query com lat/lng ou bairro", async () => {
    const fake = new FakeFetch().replyJson(200, MOCK_UNITS.upa).replyJson(200, MOCK_UNITS.upa);
    await getUnits("upa", { tipo: "gps", lat: -7.1, lng: -34.8 }, fake.fetch);
    await getUnits("usf", ORIGEM, fake.fetch);
    expect(fake.calls[0].url).toBe("/api/units?servico=upa&lat=-7.1&lng=-34.8");
    expect(fake.calls[1].url).toBe("/api/units?servico=usf&bairro=Banc%C3%A1rios");
  });

  it("404 JSON significa nenhuma unidade", async () => {
    const fake = new FakeFetch().replyJson(404, { erro: "nenhuma" });
    expect(await getUnits("upa", ORIGEM, fake.fetch)).toEqual({ value: null, source: "api" });
  });

  it("404 sem JSON usa o mock do serviço", async () => {
    // USF vira UPA fora do horário; o relógio real não pode decidir o resultado do teste.
    const result = await getUnits("upa", ORIGEM, new FakeFetch().replyHtml(404).fetch);
    expect(result).toEqual({ value: MOCK_UNITS.upa, source: "mock" });
  });

  it("lança UnitsLoadError em 500, formato inválido e rede", async () => {
    const cases = [
      new FakeFetch().replyJson(500, {}),
      new FakeFetch().replyJson(200, { unidade: 1 }),
      new FakeFetch().replyError(new Error("offline")),
    ];
    for (const fake of cases) {
      await expect(getUnits("upa", ORIGEM, fake.fetch)).rejects.toBeInstanceOf(UnitsLoadError);
    }
  });
});

describe("getQueue", () => {
  it("devolve a fila da API, o mock em 404 não-JSON e indisponível nos demais erros", async () => {
    const api = { estado: "historico", nivel: "curta", simulacao: false };
    expect((await getQueue("u1", "clinica_geral", new FakeFetch().replyJson(200, api).fetch)).value).toEqual(api);
    expect((await getQueue("u1", "clinica_geral", new FakeFetch().replyHtml(404).fetch)).value).toEqual(MOCK_QUEUE);
    const unavailable = { estado: "indisponivel" };
    expect((await getQueue("u1", "clinica_geral", new FakeFetch().replyJson(404, {}).fetch)).value).toEqual(unavailable);
    expect((await getQueue("u1", "clinica_geral", new FakeFetch().replyJson(500, {}).fetch)).value).toEqual(unavailable);
    expect((await getQueue("u1", "clinica_geral", new FakeFetch().replyError(new Error("x")).fetch)).value).toEqual(unavailable);
  });
});

describe("postQueueReport", () => {
  const report = { unitId: "u1", servico: "clinica_geral", nivel: "media", deviceId: "d1" } as const;

  it("mapeia 201, 429 e falhas", async () => {
    expect(await postQueueReport(report, new FakeFetch().replyJson(201, { ok: true }).fetch)).toBe("ok");
    expect(await postQueueReport(report, new FakeFetch().replyJson(429, { erro: "x" }).fetch)).toBe("limite");
    expect(await postQueueReport(report, new FakeFetch().replyJson(500, {}).fetch)).toBe("erro");
    expect(await postQueueReport(report, new FakeFetch().replyError(new Error("x")).fetch)).toBe("erro");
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
