import type {
  QueueStatus,
  SummaryResponse,
  TriageResponse,
  UnitsResponse,
} from "./contracts";

type Json = Record<string, unknown>;

const URGENCIAS = ["nao_urgente", "urgente", "emergencia"];
const SERVICOS = ["usf", "upa", "hospital", "pediatria", "maternidade", "samu"];
const NIVEIS = ["curta", "media", "longa"];

function isObject(v: unknown): v is Json {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isText(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function isOneOf(list: string[], v: unknown): boolean {
  return typeof v === "string" && list.includes(v);
}

function isOpcoes(v: unknown): boolean {
  return v === undefined || v === null || (Array.isArray(v) && v.every(isText));
}

/** Valida o formato mínimo do POST /api/triage. Ex.: `isTriageResponse({tipo:"alarme",motivo:"x",sinal:"y"})` */
export function isTriageResponse(v: unknown): v is TriageResponse {
  if (!isObject(v)) return false;
  if (v.tipo === "alarme") return isText(v.motivo) && isText(v.sinal);
  if (v.tipo === "pergunta") return isText(v.pergunta) && isOpcoes(v.opcoes);
  if (v.tipo !== "resultado") return false;
  return (
    isOneOf(URGENCIAS, v.urgencia) &&
    isOneOf(SERVICOS, v.servico) &&
    isText(v.justificativa) &&
    typeof v.demo === "boolean"
  );
}

function isUnidade(v: unknown): boolean {
  return (
    isObject(v) &&
    isText(v.id) &&
    isText(v.nome) &&
    isText(v.tipo) &&
    isText(v.endereco) &&
    isFiniteNumber(v.lat) &&
    isFiniteNumber(v.lng) &&
    isObject(v.horario)
  );
}

function isAlternativa(v: unknown): boolean {
  return isObject(v) && isUnidade(v.unidade) && isFiniteNumber(v.distanciaKm);
}

/** Valida o formato mínimo do GET /api/units. */
export function isUnitsResponse(v: unknown): v is UnitsResponse {
  if (!isObject(v)) return false;
  return (
    isUnidade(v.unidade) &&
    isFiniteNumber(v.distanciaKm) &&
    typeof v.abertaAgora === "boolean" &&
    isText(v.comoChegarUrl) &&
    Array.isArray(v.alternativas) &&
    v.alternativas.every(isAlternativa)
  );
}

/** Valida o formato mínimo do GET /api/queue. */
export function isQueueStatus(v: unknown): v is QueueStatus {
  if (!isObject(v)) return false;
  if (v.estado === "indisponivel") return true;
  if (!isOneOf(NIVEIS, v.nivel) || typeof v.simulacao !== "boolean") return false;
  if (v.estado === "historico") return true;
  return v.estado === "recente" && isFiniteNumber(v.relatos);
}

/** Valida o formato mínimo do POST /api/summary. */
export function isSummaryResponse(v: unknown): v is SummaryResponse {
  return isObject(v) && isText(v.resumo) && typeof v.demo === "boolean";
}
