import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { memoryQueue } from "../src/lib/queue/memory";
import { publicReport, queueSnapshot } from "../src/lib/queue/rule";
import type { QueueReport, ReportInput } from "../src/lib/queue/types";

const now = new Date("2026-11-28T15:50:00Z");

function reportAt(criadoEm: string, categoria: QueueReport["categoria"] = "normal"): QueueReport {
  return {
    id: randomUUID(),
    ofertaId: "teste:upa",
    categoria,
    statusAtendimento: "aguardando",
    statusInicial: "aguardando",
    tempoNaUnidade: "1_a_2_horas",
    deviceHash: "a".repeat(64),
    chaveIdempotencia: randomUUID(),
    criadoEm,
    statusAtualizadoEm: criadoEm,
  };
}

describe("fila por oferta", () => {
  it("publica relato individual logo no início e só agrega com quatro e maioria", () => {
    const recent = [
      reportAt("2026-11-28T15:21:00Z"),
      reportAt("2026-11-28T15:30:00Z"),
      reportAt("2026-11-28T15:40:00Z", "muito_cheia"),
    ];
    const few = queueSnapshot(recent, now, true);
    expect(few.agregado.estado).toBe("indisponivel");
    expect(few.relatos).toHaveLength(3);
    expect(few.relatos[0]).toMatchObject({
      categoria: "muito_cheia",
      statusAtendimento: "aguardando",
      tempoNaUnidade: "1_a_2_horas",
    });
    expect(few.relatos[0]).not.toHaveProperty("deviceHash");
    expect(queueSnapshot([...recent, reportAt("2026-11-28T15:49:00Z")], now, true).agregado)
      .toMatchObject({ estado: "recente", categoria: "normal", amostra: 4, simulacao: true });
    expect(queueSnapshot([...recent, reportAt("2026-11-28T15:49:00Z", "muito_cheia")], now, true).agregado)
      .toMatchObject({ estado: "indisponivel", categoria: null, amostra: 4 });
  });

  it("exige três datas e inclui a faixa completa da oitava semana", () => {
    const history = [
      ...Array.from({ length: 3 }, () => reportAt("2026-11-21T15:10:00Z")),
      ...Array.from({ length: 3 }, () => reportAt("2026-11-14T15:20:00Z")),
      ...Array.from({ length: 2 }, () => reportAt("2026-10-03T15:05:00Z")),
    ];
    expect(queueSnapshot(history, now, false)).toMatchObject({
      agregado: { estado: "historico", categoria: "normal", amostra: 8, simulacao: false },
      relatos: [],
    });
    const justTwoDates = [...history.slice(0, 6), history[0], history[1]];
    expect(queueSnapshot(justTwoDates, now, false).agregado.estado).toBe("indisponivel");
  });

  it("reenvia sem voto duplicado e preserva a hora do relato ao atualizar", () => {
    const input: ReportInput = {
      ofertaId: `teste-${randomUUID()}:upa`,
      categoria: "muito_cheia",
      statusAtendimento: "aguardando",
      tempoNaUnidade: "2_horas_ou_mais",
      deviceHash: "b".repeat(64),
      chaveIdempotencia: randomUUID(),
    };
    const created = memoryQueue.create(input, now);
    expect(created.outcome).toBe("created");
    if (!("report" in created)) throw new Error("Relato não foi gravado.");
    const later = new Date(now.getTime() + 60_000);
    expect(memoryQueue.create(input, later).outcome).toBe("replay");
    expect(memoryQueue.create({ ...input, categoria: "normal" }, later).outcome).toBe("conflict");
    expect(memoryQueue.create({ ...input, chaveIdempotencia: randomUUID() }, later).outcome).toBe("rate_limited");
    expect(memoryQueue.attend(created.report.id, "c".repeat(64), later)).toBeNull();
    const attended = memoryQueue.attend(created.report.id, input.deviceHash, later);
    expect(publicReport(attended!)).toMatchObject({
      statusAtendimento: "atendido",
      criadoEm: now.toISOString(),
      statusAtualizadoEm: later.toISOString(),
    });
    expect(memoryQueue.create(input, later).outcome).toBe("replay");
    expect(memoryQueue.list(input.ofertaId, later)).toHaveLength(1);
  });
});
