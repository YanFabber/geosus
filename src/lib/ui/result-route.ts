import type { FlowState, TriageAlarme, TriageResultado } from "./contracts";

export type ResultRoute = "alarme" | "inicio" | "resultado";

/** Emergência ou SAMU nunca mostram unidade nem movimento: viram alarme (defesa extra do front). */
export function isEmergencyResult(resultado: TriageResultado): boolean {
  return resultado.urgencia === "emergencia" || resultado.servico === "samu";
}

/**
 * Para onde /resultado manda a pessoa. Sinal de alarme tem prioridade sobre qualquer resultado.
 * Ex.: routeForFlow(null) -> "inicio"
 */
export function routeForFlow(flow: FlowState | null): ResultRoute {
  if (!flow) return "inicio";
  if (flow.alarme) return "alarme";
  if (!flow.resultado) return "inicio";
  return isEmergencyResult(flow.resultado) ? "alarme" : "resultado";
}

/** Alarme equivalente para um resultado de emergência, para a tela /alarme mostrar o motivo. */
export function alarmFromResult(resultado: TriageResultado): TriageAlarme {
  return { tipo: "alarme", motivo: resultado.justificativa, sinal: resultado.justificativa };
}
