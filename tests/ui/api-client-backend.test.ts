import { describe, expect, it } from "vitest";
import {
  UnitsLoadError,
  getQueue,
  getUnits,
  lookupUnits,
  postQueueReport,
} from "../../src/lib/ui/api-client";
import { IdempotencyKeys } from "../../src/lib/ui/backend-adapter";
import type { QueueReportRequest } from "../../src/lib/ui/contracts";
import { MOCK_QUEUE, MOCK_UNITS } from "../../src/lib/ui/mocks";
import { BAIRROS_JSON, FILA_JSON, busca, unidade } from "./backend-fixtures";
import { FakeFetch } from "./fakes";

const BAIRRO = { tipo: "bairro", bairro: "Bancários" } as const;
const GPS = { tipo: "gps", lat: -7.12, lng: -34.86 } as const;

describe("getUnits / lookupUnits", () => {
  const upa = busca([{ unidade: unidade(), distanciaKm: null }]);

  it("GPS: só manda o serviço e calcula a distância no cliente", async () => {
    const fake = new FakeFetch().replyJson(200, upa);
    const result = await getUnits("upa", GPS, fake.fetch);
    expect(fake.calls[0].url).toBe("/api/units/recommendations?servico=upa");
    expect(result.source).toBe("api");
    expect(result.value?.unidade.id).toBe("upa-bancarios:upa");
    expect(result.value?.distanciaKm).toBeGreaterThan(0);
  });

  it("bairro: resolve o bairroId pelo catálogo e manda na busca", async () => {
    const fake = new FakeFetch()
      .replyJson(200, BAIRROS_JSON)
      .replyJson(200, busca([{ unidade: unidade(), distanciaKm: 2.3 }]));
    const result = await getUnits("usf", BAIRRO, fake.fetch);
    expect(fake.calls[0].url).toBe("/api/neighborhoods");
    expect(fake.calls[1].url).toBe("/api/units/recommendations?servico=usf&bairroId=bancarios");
    expect(result.value?.distanciaKm).toBe(2.3);
  });

  it("bairro sem catálogo cai no slug do nome", async () => {
    const fake = new FakeFetch().replyHtml(404).replyJson(200, upa);
    await getUnits("upa", { tipo: "bairro", bairro: "José Américo" }, fake.fetch);
    expect(fake.calls[1].url).toBe("/api/units/recommendations?servico=upa&bairroId=jose-americo");
  });

  it("GPS sem bairro identificado não exige digitar um bairro", async () => {
    const fake = new FakeFetch().replyJson(200, busca([], "bairro_necessario"));
    expect((await lookupUnits("usf", GPS, fake.fetch)).value).toEqual({ kind: "none" });
  });

  it("USF por GPS envia apenas o bairro detectado e preserva a distância da posição real", async () => {
    const fake = new FakeFetch().replyJson(200, BAIRROS_JSON).replyJson(200, busca([{ unidade: unidade(), distanciaKm: 0 }]));
    const result = await getUnits("usf", { ...GPS, bairro: "Bancários" }, fake.fetch);
    expect(fake.calls.map((call) => call.url)).toEqual([
      "/api/neighborhoods",
      "/api/units/recommendations?servico=usf&bairroId=bancarios",
    ]);
    expect(result.value?.distanciaKm).toBeGreaterThan(0);
  });

  it("sem_oferta_confirmada mostra a UPA 24h como saída, com aviso", async () => {
    const fake = new FakeFetch().replyJson(200, busca([], "sem_oferta_confirmada")).replyJson(200, upa);
    const result = await lookupUnits("pediatria", GPS, fake.fetch);
    expect(fake.calls[1].url).toBe("/api/units/recommendations?servico=upa");
    if (result.value.kind !== "ok") throw new Error("esperava ok");
    expect(result.value.units.fallback).toContain("UPA aberta 24 horas");
  });

  it("sem oferta e sem UPA 24h devolve none (getUnits: null)", async () => {
    const fake = new FakeFetch()
      .replyJson(200, busca([], "sem_oferta_confirmada"))
      .replyJson(200, busca([], "sem_oferta_confirmada"));
    expect(await getUnits("usf", GPS, fake.fetch)).toEqual({ value: null, source: "api" });
  });

  it("falha ao buscar a UPA de saída também vira none, não erro", async () => {
    const fake = new FakeFetch().replyJson(200, busca([], "sem_oferta_confirmada")).replyJson(500, {});
    expect((await lookupUnits("usf", GPS, fake.fetch)).value).toEqual({ kind: "none" });
  });

  it("não tenta UPA quando o serviço já é UPA", async () => {
    const fake = new FakeFetch().replyJson(200, busca([], "sem_oferta_confirmada"));
    expect((await lookupUnits("upa", GPS, fake.fetch)).value).toEqual({ kind: "none" });
    expect(fake.calls).toHaveLength(1);
  });

  it("fluxo_alarme vira alarme", async () => {
    const fake = new FakeFetch().replyJson(200, busca([], "fluxo_alarme"));
    expect((await lookupUnits("samu", GPS, fake.fetch)).value).toEqual({ kind: "alarme" });
  });

  it("404 JSON significa nenhuma unidade", async () => {
    const fake = new FakeFetch().replyJson(200, BAIRROS_JSON).replyJson(404, { erro: "nenhuma" });
    expect(await getUnits("upa", BAIRRO, fake.fetch)).toEqual({ value: null, source: "api" });
  });

  it("404 sem JSON usa o mock do serviço", async () => {
    const result = await getUnits("upa", GPS, new FakeFetch().replyHtml(404).fetch);
    expect(result).toEqual({ value: MOCK_UNITS.upa, source: "mock" });
  });

  it("lança UnitsLoadError em 500, formato inválido e rede", async () => {
    const cases = [
      new FakeFetch().replyJson(500, {}),
      new FakeFetch().replyJson(200, { motivo: "ofertas_elegiveis", candidatos: [{ unidade: 1 }] }),
      new FakeFetch().replyError(new Error("offline")),
    ];
    for (const fake of cases) {
      await expect(getUnits("upa", GPS, fake.fetch)).rejects.toBeInstanceOf(UnitsLoadError);
    }
  });
});

describe("getQueue", () => {
  it("consulta por ofertaId e converte o agregado", async () => {
    const fake = new FakeFetch().replyJson(200, FILA_JSON);
    const result = await getQueue("upa-bancarios:upa", fake.fetch);
    expect(fake.calls[0].url).toBe("/api/queue?ofertaId=upa-bancarios%3Aupa");
    expect(result).toEqual({
      value: { estado: "recente", nivel: "media", relatos: 4, simulacao: true },
      source: "api",
    });
  });

  it("usa o mock em 404 não-JSON e indisponível nos demais erros", async () => {
    expect((await getQueue("u:s", new FakeFetch().replyHtml(404).fetch)).value).toEqual(MOCK_QUEUE);
    const unavailable = { estado: "indisponivel" };
    expect((await getQueue("u:s", new FakeFetch().replyJson(404, {}).fetch)).value).toEqual(unavailable);
    expect((await getQueue("u:s", new FakeFetch().replyJson(503, {}).fetch)).value).toEqual(unavailable);
    expect((await getQueue("u:s", new FakeFetch().replyJson(200, { x: 1 }).fetch)).value).toEqual(unavailable);
    expect((await getQueue("u:s", new FakeFetch().replyError(new Error("x")).fetch)).value).toEqual(unavailable);
  });
});

// digest falso: preenche 32 bytes com o tamanho do texto, o que basta para provar que o id não sai em claro.
class FakeSubtle {
  async digest(_algorithm: string, data: BufferSource): Promise<ArrayBuffer> {
    return new Uint8Array(32).fill((data as Uint8Array).byteLength).buffer;
  }
}

describe("postQueueReport", () => {
  const report: QueueReportRequest = {
    unitId: "upa-bancarios:upa",
    servico: "clinica_geral",
    nivel: "media",
    tempoNaUnidade: null,
    deviceId: "d1",
  };
  const send = (fake: FakeFetch, keys = new IdempotencyKeys(() => "key-1"), sent: QueueReportRequest = report) =>
    postQueueReport(sent, fake.fetch, keys, new FakeSubtle());
  const keyOf = (fake: FakeFetch): string | null => new Headers(fake.calls[0].init?.headers).get("Idempotency-Key");
  const bodyOf = (fake: FakeFetch): unknown => JSON.parse(String(fake.calls[0].init?.body));

  it("envia corpo do backend com hash do dispositivo e Idempotency-Key", async () => {
    const fake = new FakeFetch().replyJson(201, {});
    expect(await send(fake)).toBe("ok");
    const call = fake.calls[0];
    expect(call.url).toBe("/api/queue");
    expect(keyOf(fake)).toBe("key-1");
    expect(JSON.parse(String(call.init?.body))).toEqual({
      ofertaId: "upa-bancarios:upa",
      categoria: "normal",
      statusAtendimento: "atendido",
      tempoNaUnidade: null,
      deviceHash: "02".repeat(32),
    });
    expect(String(call.init?.body)).not.toContain('"d1"');
  });

  it("manda movimento e tempo até o atendimento num único POST", async () => {
    const fake = new FakeFetch().replyJson(201, {});
    expect(await send(fake, undefined, { ...report, nivel: "longa", tempoNaUnidade: "2_horas_ou_mais" })).toBe("ok");
    expect(fake.calls).toHaveLength(1);
    expect(bodyOf(fake)).toMatchObject({ categoria: "muito_cheia", tempoNaUnidade: "2_horas_ou_mais" });
    expect(keyOf(fake)).toBe("key-1");
  });

  it("trocar o tempo depois de uma falha de rede usa chave nova (mesma chave com corpo diferente dá 409)", async () => {
    let n = 0;
    const keys = new IdempotencyKeys(() => `key-${++n}`);
    await send(new FakeFetch().replyError(new Error("offline")), keys, { ...report, tempoNaUnidade: "30_a_59_min" });
    const changed = new FakeFetch().replyJson(201, {});
    await send(changed, keys, { ...report, tempoNaUnidade: "1_a_2_horas" });
    const sameAsFirst = new FakeFetch().replyJson(201, {});
    await send(sameAsFirst, keys, { ...report, tempoNaUnidade: "30_a_59_min" });
    expect([keyOf(changed), keyOf(sameAsFirst)]).toEqual(["key-2", "key-1"]);
  });

  it("mapeia 200, 429, 409, 503 e rede", async () => {
    expect(await send(new FakeFetch().replyJson(200, {}))).toBe("ok");
    expect(await send(new FakeFetch().replyJson(429, {}))).toBe("limite");
    expect(await send(new FakeFetch().replyJson(409, {}))).toBe("erro");
    expect(await send(new FakeFetch().replyJson(503, {}))).toBe("erro");
    expect(await send(new FakeFetch().replyError(new Error("x")))).toBe("erro");
  });

  it("reenvio depois de falha de rede ou 503 reutiliza a mesma chave", async () => {
    let n = 0;
    const keys = new IdempotencyKeys(() => `key-${++n}`);
    await send(new FakeFetch().replyError(new Error("offline")), keys);
    const retry = new FakeFetch().replyJson(503, {});
    await send(retry, keys);
    const last = new FakeFetch().replyJson(201, {});
    await send(last, keys);
    expect([keyOf(retry), keyOf(last)]).toEqual(["key-1", "key-1"]);
  });

  it("depois de resposta definitiva, a próxima tentativa usa chave nova", async () => {
    let n = 0;
    const keys = new IdempotencyKeys(() => `key-${++n}`);
    await send(new FakeFetch().replyJson(429, {}), keys);
    const next = new FakeFetch().replyJson(201, {});
    await send(next, keys);
    expect(keyOf(next)).toBe("key-2");
  });

  it("sem crypto.subtle (http) devolve erro sem chamar a rede", async () => {
    const fake = new FakeFetch();
    expect(await postQueueReport(report, fake.fetch, new IdempotencyKeys(() => "k"), null)).toBe("erro");
    expect(fake.calls).toHaveLength(0);
  });
});
