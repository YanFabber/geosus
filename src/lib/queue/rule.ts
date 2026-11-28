import { recifeTime } from "../geo/recife";
import type { AgregadoFila, Category, ConsultaFilaResponse, QueueReport, RelatoPublico } from "./types";

export const recentWindowMs = 30 * 60 * 1000;
// Include the entire two-hour slot on the earliest matching day.
export const historyWindowMs = (8 * 7 * 24 + 2) * 60 * 60 * 1000;

type Vote = Pick<QueueReport, "categoria">;

function majority(reports: Vote[]): Category | null {
  const counts: Record<Category, number> = { pouca_gente: 0, normal: 0, muito_cheia: 0 };
  for (const report of reports) {
    counts[report.categoria]++;
    if (counts[report.categoria] > reports.length / 2) return report.categoria;
  }
  return null;
}

export function aggregateRecent(votes: Vote[], now: Date, simulacao: boolean): AgregadoFila {
  const categoria = votes.length >= 4 ? majority(votes) : null;
  return {
    estado: categoria ? "recente" : "indisponivel",
    categoria,
    amostra: votes.length,
    janela: "ultimos_30_min",
    atualizadoEm: now.toISOString(),
    simulacao,
  };
}

export function publicReport(report: QueueReport): RelatoPublico {
  return {
    id: report.id,
    ofertaId: report.ofertaId,
    apelido: `Visitante ${report.id.slice(0, 8).toUpperCase()}`,
    categoria: report.categoria,
    statusAtendimento: report.statusAtendimento,
    tempoNaUnidade: report.tempoNaUnidade,
    criadoEm: report.criadoEm,
    statusAtualizadoEm: report.statusAtualizadoEm,
  };
}

export function queueSnapshot(reports: QueueReport[], now: Date, simulacao: boolean): ConsultaFilaResponse {
  const nowMs = now.getTime();
  const recent = reports.filter(({ criadoEm }) => {
    const age = nowMs - Date.parse(criadoEm);
    return age >= 0 && age < recentWindowMs;
  });

  const latest = recent.toSorted((a, b) => b.criadoEm.localeCompare(a.criadoEm) || a.id.localeCompare(b.id));
  const agregado = aggregateRecent(recent, now, simulacao);

  if (recent.length < 4) {
    const local = recifeTime(now);
    const dates = new Set<string>();
    const historical = reports.filter(({ criadoEm }) => {
      const reportedAt = new Date(criadoEm);
      if (nowMs - reportedAt.getTime() > historyWindowMs) return false;
      const reported = recifeTime(reportedAt);
      const sameSlot = reported.day === local.day
        && reported.date < local.date
        && Math.floor(reported.minutes / 120) === Math.floor(local.minutes / 120);
      if (sameSlot) dates.add(reported.date);
      return sameSlot;
    });

    if (historical.length >= 8 && dates.size >= 3) {
      agregado.categoria = majority(historical);
      agregado.janela = "mesma_faixa_8_semanas";
      agregado.amostra = historical.length;
      if (agregado.categoria) agregado.estado = "historico";
    }
  }

  return {
    agregado,
    relatos: latest.slice(0, 20).map(publicReport),
  };
}
