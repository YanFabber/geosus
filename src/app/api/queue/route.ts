import { z } from "zod";
import { apiError, queryParams, readJson } from "@/lib/api";
import { publicReport } from "@/lib/queue/rule";
import { readQueue, recordQueueReport } from "@/lib/queue/store";
import { createReport, type MutacaoFilaResponse } from "@/lib/queue/types";
import { findOffer } from "@/lib/units/catalog";
import { ofertaId } from "@/lib/units/types";

const query = z.strictObject({ ofertaId });
const noCache = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const params = query.safeParse(queryParams(request));
  if (!params.success) return apiError(400, "Informe uma oferta válida.");
  const { ofertaId } = params.data;
  if (!findOffer(ofertaId)) return apiError(404, "Oferta não encontrada.");

  try {
    return Response.json(await readQueue(ofertaId, new Date()), { headers: noCache });
  } catch {
    return apiError(503, "Não foi possível consultar a fila.");
  }
}

export async function POST(request: Request) {
  const input = createReport.safeParse(await readJson(request));
  const key = z.uuid().safeParse(request.headers.get("Idempotency-Key"));
  if (!input.success || !key.success) return apiError(400, "Relato ou chave de idempotência inválidos.");
  if (!findOffer(input.data.ofertaId)) return apiError(404, "Oferta não encontrada.");

  try {
    const result = await recordQueueReport({ ...input.data, chaveIdempotencia: key.data.toLowerCase() }, new Date());
    if (!("report" in result)) {
      return result.outcome === "conflict"
        ? apiError(409, "A chave já foi usada para um relato diferente.")
        : apiError(429, "Você já relatou esta oferta nos últimos 30 minutos.");
    }
    const now = new Date(Math.max(Date.now(), Date.parse(result.report.criadoEm)));
    const snapshot = await readQueue(result.report.ofertaId, now);
    return Response.json({ relato: publicReport(result.report), ...snapshot } satisfies MutacaoFilaResponse, {
      status: result.outcome === "created" ? 201 : 200,
      headers: noCache,
    });
  } catch {
    return apiError(503, "Não foi possível processar o relato. Reenvie com a mesma chave.");
  }
}
