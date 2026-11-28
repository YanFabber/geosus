import { z } from "zod";
import { apiError, readJson } from "@/lib/api";
import { publicReport } from "@/lib/queue/rule";
import { attendQueueReport, readQueue } from "@/lib/queue/store";
import { updateReport, type MutacaoFilaResponse } from "@/lib/queue/types";

export async function PATCH(request: Request, context: RouteContext<"/api/queue/[relatoId]">) {
  const id = z.uuid().safeParse((await context.params).relatoId);
  const input = updateReport.safeParse(await readJson(request));
  if (!id.success || !input.success) return apiError(400, "Dados de atualização inválidos.");

  try {
    const report = await attendQueueReport(id.data, input.data.deviceHash, new Date());
    if (!report) return apiError(404, "Relato não encontrado.");
    const snapshot = await readQueue(report.ofertaId, new Date());
    return Response.json({ relato: publicReport(report), ...snapshot } satisfies MutacaoFilaResponse, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return apiError(503, "Não foi possível atualizar o relato.");
  }
}
