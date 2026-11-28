import type {
  ApiResult,
  Origem,
  QueueReportOutcome,
  QueueReportRequest,
  QueueStatus,
  Servico,
  ServicoFila,
  SummaryRequest,
  SummaryResponse,
  TriageRequest,
  TriageResponse,
  TriageResultado,
  UnitsResponse,
} from "./contracts";
import {
  isQueueStatus,
  isSummaryResponse,
  isTriageResponse,
  isUnitsResponse,
} from "./guards";
import {
  MOCK_QUEUE,
  mockSummary,
  mockTriage,
  mockUnits,
} from "./mocks";

const TRIAGE_TIMEOUT_MS = 20_000;
const UNITS_TIMEOUT_MS = 8_000;
const QUEUE_TIMEOUT_MS = 8_000;
const SUMMARY_TIMEOUT_MS = 15_000;

export const SAFE_TRIAGE_FALLBACK: TriageResultado = {
  tipo: "resultado",
  urgencia: "urgente",
  servico: "upa",
  justificativa:
    "Não conseguimos avaliar com segurança agora. Por precaução, procure uma UPA.",
  demo: false,
};

/** Falha ao carregar unidades (rede, 5xx, JSON inválido): a tela mostra "Tentar de novo". */
export class UnitsLoadError extends Error {
  constructor(detail: string) {
    super(`Falha ao carregar unidades: ${detail}`);
    this.name = "UnitsLoadError";
  }
}

type Fetcher = typeof fetch;

function isJson(res: Response): boolean {
  return (res.headers.get("content-type") ?? "").includes("application/json");
}

// 404 sem JSON = rota ainda não existe (outro papel não publicou): usamos mock.
function isMissingRoute(res: Response): boolean {
  return res.status === 404 && !isJson(res);
}

async function request(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  fetchImpl: Fetcher,
): Promise<Response> {
  return fetchImpl(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return undefined;
  }
}

const JSON_HEADERS = { "content-type": "application/json" };

/** POST /api/triage. Nunca lança: erro vira resultado seguro (UPA). */
export async function postTriage(
  req: TriageRequest,
  fetchImpl: Fetcher = fetch,
): Promise<ApiResult<TriageResponse>> {
  try {
    const res = await request(
      "/api/triage",
      { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(req) },
      TRIAGE_TIMEOUT_MS,
      fetchImpl,
    );
    // MOCK-FALLBACK: rota ainda não publicada
    if (isMissingRoute(res)) return { value: mockTriage(req), source: "mock" };
    const body = res.ok ? await readJson(res) : undefined;
    if (isTriageResponse(body)) return { value: body, source: "api" };
  } catch {
    // cai no fallback seguro abaixo
  }
  // SAFE-FALLBACK: na dúvida, escalar para UPA
  return { value: SAFE_TRIAGE_FALLBACK, source: "fallback_seguro" };
}

function unitsUrl(servico: Servico, origem: Origem): string {
  const params = new URLSearchParams({ servico });
  if (origem.tipo === "gps") {
    params.set("lat", String(origem.lat));
    params.set("lng", String(origem.lng));
  } else {
    params.set("bairro", origem.bairro);
  }
  return `/api/units?${params.toString()}`;
}

/** GET /api/units. `value: null` = nenhuma unidade compatível (404 JSON). Lança UnitsLoadError em falha. */
export async function getUnits(
  servico: Servico,
  origem: Origem,
  fetchImpl: Fetcher = fetch,
): Promise<ApiResult<UnitsResponse | null>> {
  let res: Response;
  try {
    res = await request(unitsUrl(servico, origem), {}, UNITS_TIMEOUT_MS, fetchImpl);
  } catch (e) {
    throw new UnitsLoadError(e instanceof Error ? e.message : "rede indisponível");
  }
  // MOCK-FALLBACK: rota ainda não publicada
  if (isMissingRoute(res)) return { value: mockUnits(servico), source: "mock" };
  if (res.status === 404) return { value: null, source: "api" };
  const body = res.ok ? await readJson(res) : undefined;
  if (!isUnitsResponse(body)) {
    throw new UnitsLoadError(`status ${res.status}, formato inesperado`);
  }
  return { value: body, source: "api" };
}

const QUEUE_UNAVAILABLE: QueueStatus = { estado: "indisponivel" };

/** GET /api/queue. Nunca lança: falha vira `indisponivel`. */
export async function getQueue(
  unitId: string,
  servico: ServicoFila,
  fetchImpl: Fetcher = fetch,
): Promise<ApiResult<QueueStatus>> {
  const query = new URLSearchParams({ unitId, servico }).toString();
  try {
    const res = await request(`/api/queue?${query}`, {}, QUEUE_TIMEOUT_MS, fetchImpl);
    // MOCK-FALLBACK: rota ainda não publicada
    if (isMissingRoute(res)) return { value: MOCK_QUEUE, source: "mock" };
    const body = res.ok ? await readJson(res) : undefined;
    if (isQueueStatus(body)) return { value: body, source: "api" };
  } catch {
    // cai em indisponível abaixo
  }
  return { value: QUEUE_UNAVAILABLE, source: "api" };
}

/** POST /api/queue: 201 → ok, 429 → limite, qualquer outra coisa → erro. */
export async function postQueueReport(
  r: QueueReportRequest,
  fetchImpl: Fetcher = fetch,
): Promise<QueueReportOutcome> {
  try {
    const res = await request(
      "/api/queue",
      { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(r) },
      QUEUE_TIMEOUT_MS,
      fetchImpl,
    );
    if (res.status === 429) return "limite";
    return res.ok ? "ok" : "erro";
  } catch {
    return "erro";
  }
}

/** POST /api/summary. Nunca lança: falha vira resumo local (fallback_seguro). */
export async function postSummary(
  req: SummaryRequest,
  fetchImpl: Fetcher = fetch,
): Promise<ApiResult<SummaryResponse>> {
  try {
    const res = await request(
      "/api/summary",
      { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(req) },
      SUMMARY_TIMEOUT_MS,
      fetchImpl,
    );
    // MOCK-FALLBACK: rota ainda não publicada
    if (isMissingRoute(res)) return { value: mockSummary(req), source: "mock" };
    const body = res.ok ? await readJson(res) : undefined;
    if (isSummaryResponse(body)) return { value: body, source: "api" };
  } catch {
    // cai no template local abaixo
  }
  // SAFE-FALLBACK: resumo montado no cliente
  return { value: mockSummary(req), source: "fallback_seguro" };
}
