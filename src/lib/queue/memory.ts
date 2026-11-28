import { randomUUID } from "node:crypto";
import { historyWindowMs, recentWindowMs } from "./rule";
import type { QueueReport, ReportInput, WriteResult } from "./types";

const scope = globalThis as typeof globalThis & { geoSusDemoReports?: Map<string, QueueReport> };
const reports = scope.geoSusDemoReports ??= new Map();

export const memoryQueue = {
  recentVotes(offerIds: string[], now: Date) {
    const ids = new Set(offerIds);
    const end = now.getTime();
    const start = end - recentWindowMs;
    return Array.from(reports.values()).filter((report) => {
      const createdAt = Date.parse(report.criadoEm);
      return ids.has(report.ofertaId) && createdAt > start && createdAt <= end;
    });
  },

  list(ofertaId: string, now: Date) {
    const windowStart = now.getTime() - historyWindowMs;
    return Array.from(reports.values()).filter((report) =>
      report.ofertaId === ofertaId && Date.parse(report.criadoEm) >= windowStart,
    );
  },

  create(input: ReportInput, now: Date): WriteResult {
    const fromDevice = Array.from(reports.values()).filter((report) =>
      report.ofertaId === input.ofertaId && report.deviceHash === input.deviceHash,
    );
    const previous = fromDevice.find((report) => report.chaveIdempotencia === input.chaveIdempotencia);
    if (previous) {
      const sameInput = previous.categoria === input.categoria
        && previous.statusInicial === input.statusAtendimento
        && previous.tempoNaUnidade === input.tempoNaUnidade;
      return sameInput ? { outcome: "replay", report: previous } : { outcome: "conflict" };
    }
    if (fromDevice.some((report) => now.getTime() - Date.parse(report.criadoEm) < recentWindowMs)) {
      return { outcome: "rate_limited" };
    }

    const instant = now.toISOString();
    const report: QueueReport = {
      ...input,
      id: randomUUID(),
      statusInicial: input.statusAtendimento,
      criadoEm: instant,
      statusAtualizadoEm: instant,
    };
    reports.set(report.id, report);
    return { outcome: "created", report };
  },

  attend(id: string, deviceHash: string, now: Date): QueueReport | null {
    const report = reports.get(id);
    if (!report || report.deviceHash !== deviceHash) return null;
    if (report.statusAtendimento !== "atendido") {
      report.statusAtendimento = "atendido";
      report.statusAtualizadoEm = now.toISOString();
    }
    return report;
  },
};
