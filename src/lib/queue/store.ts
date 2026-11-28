import "server-only";
import { supabase } from "../supabase/server";
import { memoryQueue } from "./memory";
import { aggregateRecent, historyWindowMs, queueSnapshot, recentWindowMs } from "./rule";
import type { Category, QueueReport, ReportInput, WriteResult } from "./types";

export const simulacao = !supabase || process.env.DEMO_MODE === "true" || !process.env.GROQ_API_KEY;

type Row = {
  id: string;
  oferta_id: string;
  categoria: QueueReport["categoria"];
  status_atendimento: QueueReport["statusAtendimento"];
  status_inicial: QueueReport["statusInicial"];
  tempo_na_unidade: QueueReport["tempoNaUnidade"];
  device_hash: string;
  chave_idempotencia: string;
  criado_em: string;
  status_atualizado_em: string;
};

function fromRow(row: Row): QueueReport {
  return {
    id: row.id,
    ofertaId: row.oferta_id,
    categoria: row.categoria,
    statusAtendimento: row.status_atendimento,
    statusInicial: row.status_inicial,
    tempoNaUnidade: row.tempo_na_unidade,
    deviceHash: row.device_hash,
    chaveIdempotencia: row.chave_idempotencia,
    criadoEm: new Date(row.criado_em).toISOString(),
    statusAtualizadoEm: new Date(row.status_atualizado_em).toISOString(),
  };
}

export async function readQueue(ofertaId: string, now: Date) {
  if (!supabase) return queueSnapshot(memoryQueue.list(ofertaId, now), now, true);

  const reports: QueueReport[] = [];
  const start = new Date(now.getTime() - historyWindowMs).toISOString();
  const pageSize = 250;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from("queue_reports")
      .select("*")
      .eq("oferta_id", ofertaId)
      .eq("simulado", simulacao)
      .gte("criado_em", start)
      .lte("criado_em", now.toISOString())
      .order("criado_em")
      .order("id")
      .range(offset, offset + pageSize - 1);
    if (error) throw error;
    reports.push(...data.map(fromRow));
    if (data.length < pageSize) break;
  }
  return queueSnapshot(reports, now, simulacao);
}

export async function readRecentMovements(offerIds: string[], now: Date) {
  const ids = [...new Set(offerIds)];
  const votes = new Map<string, { categoria: Category }[]>(ids.map((id) => [id, []]));
  if (supabase && ids.length > 0) {
    const start = new Date(now.getTime() - recentWindowMs).toISOString();
    const signal = AbortSignal.timeout(2500);
    const pageSize = 250;

    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await supabase.from("queue_reports")
        .select("oferta_id,categoria")
        .in("oferta_id", ids)
        .eq("simulado", simulacao)
        .gt("criado_em", start)
        .lte("criado_em", now.toISOString())
        .order("criado_em")
        .order("id")
        .range(offset, offset + pageSize - 1)
        .abortSignal(signal);
      if (error) throw error;
      for (const vote of data) votes.get(vote.oferta_id)?.push(vote);
      if (data.length < pageSize) break;
    }
  } else if (ids.length > 0) {
    for (const vote of memoryQueue.recentVotes(ids, now)) {
      votes.get(vote.ofertaId)?.push(vote);
    }
  }

  return new Map([...votes.entries()].map(([id, recent]) => [id, aggregateRecent(recent, now, simulacao)]));
}

export async function recordQueueReport(input: ReportInput, now: Date): Promise<WriteResult> {
  if (!supabase) return memoryQueue.create(input, now);

  const { data, error } = await supabase.rpc("geosus_record_queue_report", {
    p_oferta_id: input.ofertaId,
    p_categoria: input.categoria,
    p_status: input.statusAtendimento,
    p_tempo: input.tempoNaUnidade,
    p_device_hash: input.deviceHash,
    p_chave: input.chaveIdempotencia,
    p_simulado: simulacao,
  });
  if (error) throw error;

  const outcome = data.outcome;
  if (outcome === "created" || outcome === "replay") return { outcome, report: fromRow(data.report) };
  if (outcome === "conflict" || outcome === "rate_limited") return { outcome };
  throw new Error("Resultado inesperado ao gravar relato.");
}

export async function attendQueueReport(id: string, deviceHash: string, now: Date) {
  if (!supabase) return memoryQueue.attend(id, deviceHash, now);

  const { data, error } = await supabase.from("queue_reports")
    .update({ status_atendimento: "atendido", status_atualizado_em: now.toISOString() })
    .eq("id", id)
    .eq("device_hash", deviceHash)
    .eq("simulado", simulacao)
    .neq("status_atendimento", "atendido")
    .select()
    .maybeSingle();
  if (error) throw error;
  if (data) return fromRow(data);

  const existing = await supabase.from("queue_reports")
    .select()
    .eq("id", id)
    .eq("device_hash", deviceHash)
    .eq("simulado", simulacao)
    .maybeSingle();
  if (existing.error) throw existing.error;
  return existing.data ? fromRow(existing.data) : null;
}
