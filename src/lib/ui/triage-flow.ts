import type {
  ApiResult,
  DataSource,
  FlowState,
  TriageAlarme,
  TriageRequest,
  TriageResponse,
} from "./contracts";
import { type FlowRoute, isEmergencyResult, nextRoute } from "./options";
import { type AlarmSignal, detectAlarm } from "./redflags-client";

export interface TriageOutcome {
  patch: Partial<FlowState>;
  route: FlowRoute;
}

type PostTriage = (req: TriageRequest) => Promise<ApiResult<TriageResponse>>;

const CLEARED = { pergunta: null, resultado: null, alarme: null } as const;

function alarmFrom(signal: AlarmSignal): TriageAlarme {
  return { tipo: "alarme", motivo: signal.motivo, sinal: signal.sinal };
}

/** Texto que o cliente confere: relato + respostas (nunca as perguntas, que citam sintomas). */
export function alarmTextOf(req: TriageRequest): string {
  return [req.relato, ...req.turnos.map((t) => t.resposta)].join(" . ");
}

function patchFromResponse(resp: TriageResponse, source: DataSource): Partial<FlowState> {
  const base = { ...CLEARED, source, demo: false };
  if (resp.tipo === "alarme") return { ...base, alarme: resp };
  if (resp.tipo === "pergunta") return { ...base, pergunta: resp };
  if (isEmergencyResult(resp.urgencia, resp.servico)) {
    const sinal = "Avaliação indica emergência";
    return { ...base, alarme: { tipo: "alarme", motivo: resp.justificativa, sinal }, demo: resp.demo };
  }
  return { ...base, resultado: resp, demo: resp.demo };
}

/**
 * Decide o próximo passo: sinal de alarme no cliente vence (sem rede); senão
 * pergunta ao servidor. Ex.: `await evaluateTriage({ relato, turnos: [] }, postTriage)`
 */
export async function evaluateTriage(
  req: TriageRequest,
  post: PostTriage,
  detect: (text: string) => AlarmSignal | null = detectAlarm,
): Promise<TriageOutcome> {
  const signal = detect(alarmTextOf(req));
  const turnos = req.turnos;
  if (signal) {
    const patch = { ...CLEARED, relato: req.relato, turnos, alarme: alarmFrom(signal), source: "api" as const, demo: false };
    return { patch, route: "/alarme" };
  }
  const { value, source } = await post(req);
  return {
    patch: { relato: req.relato, turnos, ...patchFromResponse(value, source) },
    route: nextRoute(value),
  };
}

/** O último passo veio de dados de exemplo (rota ainda sem resposta): a tela precisa avisar. */
export function isMockStep(flow: Pick<FlowState, "source"> | null): boolean {
  return flow?.source === "mock";
}
