import {
  IdempotencyKeys,
  buildQueueReportBody,
  haversineKm,
  originCoords,
  toUiUnit,
  outcomeFromStatus,
  parseBairros,
  parseBusca,
  parseFila,
  reportAttemptKey,
  resolveBairro,
  toQueueStatus,
  toUnitsLookup,
  toUpaFallbackLookup,
  type LookupContext,
  type UnitsLookup,
} from "./backend-adapter";
import type { BairroBackend, BuscaOfertasBackend, UnidadeBackend } from "./backend-types";
import type {
  ApiResult,
  Origem,
  QueueReportOutcome,
  QueueReportRequest,
  QueueStatus,
  Servico,
  SummaryRequest,
  SummaryResponse,
  Unidade,
  TriageRequest,
  TriageResponse,
  TriageResultado,
  UnitsResponse,
} from "./contracts";
import { makeUuidV4, sha256Hex } from "./device-id";
import { isSummaryResponse, isTriageResponse } from "./guards";
import { MOCK_QUEUE, mockSummary, mockTriage, mockUnits } from "./mocks";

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

// ---------- unidades (GET /api/units/recommendations + GET /api/neighborhoods) ----------

interface Place {
  bairroId: string | null;
  coords: { lat: number; lng: number } | null;
}

async function fetchBairros(fetchImpl: Fetcher): Promise<BairroBackend[] | null> {
  try {
    const res = await request("/api/neighborhoods", {}, UNITS_TIMEOUT_MS, fetchImpl);
    return res.ok ? parseBairros(await readJson(res)) : null;
  } catch {
    return null;
  }
}

// GPS fica no navegador (só vira distância local); bairro vira `bairroId` pelo catálogo, ou pelo slug do nome.
async function resolvePlace(origem: Origem, servico: Servico, fetchImpl: Fetcher): Promise<Place> {
  const bairro = origem.bairro;
  if (!bairro || (origem.tipo === "gps" && servico !== "usf")) {
    return { bairroId: null, coords: null };
  }
  const found = resolveBairro(bairro, await fetchBairros(fetchImpl));
  if (origem.tipo === "gps" && !found.coords) return { bairroId: null, coords: null };
  return { bairroId: found.id, coords: found.coords };
}

function recommendationsUrl(servico: Servico, bairroId: string | null): string {
  const params = new URLSearchParams({ servico });
  if (bairroId) params.set("bairroId", bairroId);
  return `/api/units/recommendations?${params.toString()}`;
}

type SearchOutcome = BuscaOfertasBackend | "mock" | "none";

async function searchOffers(servico: Servico, bairroId: string | null, fetchImpl: Fetcher): Promise<SearchOutcome> {
  let res: Response;
  try {
    res = await request(recommendationsUrl(servico, bairroId), {}, UNITS_TIMEOUT_MS, fetchImpl);
  } catch (e) {
    throw new UnitsLoadError(e instanceof Error ? e.message : "rede indisponível");
  }
  // MOCK-FALLBACK: rota ainda não publicada
  if (isMissingRoute(res)) return "mock";
  if (res.status === 404) return "none";
  const busca = res.ok ? parseBusca(await readJson(res)) : null;
  if (!busca) throw new UnitsLoadError(`status ${res.status}, formato inesperado`);
  return busca;
}

// Sem oferta confirmada, a saída segura é a UPA 24h mais perto (se houver); nunca um chute.
async function upaFallback(ctx: LookupContext, bairroId: string | null, fetchImpl: Fetcher): Promise<UnitsLookup> {
  const upa = await searchOffers("upa", bairroId, fetchImpl).catch(() => "none" as const);
  return typeof upa === "object" ? toUpaFallbackLookup(upa, ctx) : { kind: "none" };
}

/**
 * Busca unidades já no vocabulário da UI. Distingue "pedir bairro" e "sem oferta confirmada"
 * de erro. Lança UnitsLoadError em falha de rede/5xx/formato.
 * Ex.: `await lookupUnits("usf", { tipo: "bairro", bairro: "Bancários" })`
 */
export async function lookupUnits(
  servico: Servico,
  origem: Origem,
  fetchImpl: Fetcher = fetch,
  agora: Date = new Date(),
): Promise<ApiResult<UnitsLookup>> {
  const place = await resolvePlace(origem, servico, fetchImpl);
  const ctx: LookupContext = {
    servico,
    from: originCoords(origem, place.coords),
    approximate: origem.tipo === "bairro",
    agora,
  };
  const outcome = await searchOffers(servico, place.bairroId, fetchImpl);
  if (outcome === "mock") return { value: { kind: "ok", units: mockUnits(servico) }, source: "mock" };
  const canFallBack = servico !== "upa" && servico !== "samu";
  // GPS sem bairro reconhecido não tem como "pedir bairro" de novo: trata como sem oferta e cai na UPA.
  const lookup: UnitsLookup = outcome === "none" ? { kind: "none" } : toUnitsLookup(outcome, ctx);
  const noOffer = lookup.kind === "none" || (lookup.kind === "need_bairro" && origem.tipo === "gps");
  if (!noOffer) return { value: lookup, source: "api" };
  if (!canFallBack) return { value: { kind: "none" }, source: "api" };
  return { value: await upaFallback(ctx, place.bairroId, fetchImpl), source: "api" };
}

/**
 * Todas as unidades do catálogo (abertas ou não), da mais perto para a mais longe: é o que a aba Mapa mostra.
 * Devolve null quando a rota não existe (o chamador usa os dados de exemplo). Lança UnitsLoadError em falha.
 */
export async function lookupCatalog(
  origem: Origem | null,
  fetchImpl: Fetcher = fetch,
  agora: Date = new Date(),
): Promise<Array<{ unidade: Unidade; distanciaKm: number }> | null> {
  const [place, res] = await Promise.all([
    origem ? resolvePlace(origem, "upa", fetchImpl) : null,
    request("/api/units", {}, UNITS_TIMEOUT_MS, fetchImpl),
  ]);
  if (isMissingRoute(res)) return null;
  const body: unknown = res.ok ? await readJson(res) : null;
  const raw = body && typeof body === "object" ? (body as { unidades?: unknown }).unidades : null;
  if (!Array.isArray(raw)) throw new UnitsLoadError(`status ${res.status}, formato inesperado`);
  // Sem local escolhido, o mapa mostra a cidade inteira e a distância fica sem cálculo.
  const from = origem && place ? originCoords(origem, place.coords) : null;
  return (raw as UnidadeBackend[])
    .flatMap((u) => {
      const servico = Array.isArray(u?.ofertas) ? u.ofertas[0]?.servico : undefined;
      const unidade = servico ? toUiUnit(u, servico as Servico, agora) : null;
      return unidade ? [{ unidade, distanciaKm: from ? haversineKm(from, unidade) : Number.NaN }] : [];
    })
    .sort((a, b) => (a.distanciaKm || 0) - (b.distanciaKm || 0));
}

/** Versão simples de lookupUnits: `value: null` quando não há unidade para mostrar. */
export async function getUnits(
  servico: Servico,
  origem: Origem,
  fetchImpl: Fetcher = fetch,
): Promise<ApiResult<UnitsResponse | null>> {
  const { value, source } = await lookupUnits(servico, origem, fetchImpl);
  return { value: value.kind === "ok" ? value.units : null, source };
}

// ---------- fila (GET/POST /api/queue) ----------

const QUEUE_UNAVAILABLE: QueueStatus = { estado: "indisponivel" };

/** GET /api/queue?ofertaId=. `ofertaId` é o `unidade.id` que a UI recebe. Nunca lança. */
export async function getQueue(
  ofertaId: string,
  fetchImpl: Fetcher = fetch,
): Promise<ApiResult<QueueStatus>> {
  const query = new URLSearchParams({ ofertaId }).toString();
  try {
    const res = await request(`/api/queue?${query}`, {}, QUEUE_TIMEOUT_MS, fetchImpl);
    // MOCK-FALLBACK: rota ainda não publicada
    if (isMissingRoute(res)) return { value: MOCK_QUEUE, source: "mock" };
    const consulta = res.ok ? parseFila(await readJson(res)) : null;
    if (consulta) return { value: toQueueStatus(consulta), source: "api" };
  } catch {
    // cai em indisponível abaixo
  }
  return { value: QUEUE_UNAVAILABLE, source: "api" };
}

// Reenvio depois de falha de rede reaproveita a chave; com resposta definitiva ela é descartada.
const IDEMPOTENCY_KEYS = new IdempotencyKeys(() => makeUuidV4(crypto));

function isDefinitive(status: number): boolean {
  return status < 500;
}

/**
 * POST /api/queue com `Idempotency-Key`: um relato só, com o movimento e o tempo até o atendimento
 * (`r.tempoNaUnidade`, null se a pessoa pulou). `r.unitId` é o id da oferta e `r.deviceId` só sai daqui
 * como SHA-256. 201/200 → ok, 429 → limite, o resto (409, 503, rede) → erro.
 */
export async function postQueueReport(
  r: QueueReportRequest,
  fetchImpl: Fetcher = fetch,
  keys: IdempotencyKeys = IDEMPOTENCY_KEYS,
  subtle: Pick<SubtleCrypto, "digest"> | null = globalThis.crypto?.subtle ?? null,
): Promise<QueueReportOutcome> {
  if (!subtle) return "erro"; // crypto.subtle só existe em https/localhost
  try {
    const deviceHash = await sha256Hex(r.deviceId, subtle);
    const body = buildQueueReportBody(r.unitId, r.nivel, deviceHash, r.tempoNaUnidade);
    const attempt = reportAttemptKey(body);
    const res = await request(
      "/api/queue",
      {
        method: "POST",
        headers: { ...JSON_HEADERS, "Idempotency-Key": keys.forAttempt(attempt) },
        body: JSON.stringify(body),
      },
      QUEUE_TIMEOUT_MS,
      fetchImpl,
    );
    if (isDefinitive(res.status)) keys.release(attempt);
    return outcomeFromStatus(res.status);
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
