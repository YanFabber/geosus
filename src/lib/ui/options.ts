import type { Servico, TriageResponse, Urgencia } from "./contracts";

export const UNSURE_OPTION = "Não tenho certeza";

export type FlowRoute = "/triagem" | "/resultado" | "/alarme";

/** Acrescenta "Não tenho certeza" uma única vez, sempre por último. */
export function withUnsureOption(opcoes: readonly string[] | undefined): string[] {
  const own = (opcoes ?? []).filter((o) => o.trim().toLowerCase() !== UNSURE_OPTION.toLowerCase());
  return [...own, UNSURE_OPTION];
}

/** Nunca rebaixar: emergência ou SAMU é tratado como alarme. */
export function isEmergencyResult(urgencia: Urgencia, servico: Servico): boolean {
  return urgencia === "emergencia" || servico === "samu";
}

/** Próxima tela para a resposta da triagem. Ex.: `nextRoute({tipo:"pergunta",pergunta:"?"})` → "/triagem" */
export function nextRoute(resp: TriageResponse): FlowRoute {
  if (resp.tipo === "alarme") return "/alarme";
  if (resp.tipo === "pergunta") return "/triagem";
  return isEmergencyResult(resp.urgencia, resp.servico) ? "/alarme" : "/resultado";
}
