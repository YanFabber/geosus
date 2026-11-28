import type {
  BairroBackend,
  BuscaOfertasBackend,
  CategoriaFila,
  ConsultaFilaBackend,
  HorarioBackend,
  MotivoBusca,
  OfertaBackend,
  RelatoFilaBody,
  TempoNaUnidade,
  UnidadeBackend,
} from "./backend-types";
import type {
  NivelFila,
  Origem,
  Perfil,
  QueueReportOutcome,
  QueueStatus,
  Servico,
  TipoUnidade,
  Unidade,
  UnitsResponse,
} from "./contracts";
import { directionsUrl } from "./maps-url";
import { recifeClock } from "./result-copy";

/** Resultado de buscar unidades já no vocabulário da UI. */
export type UnitsLookup =
  | { kind: "ok"; units: UnitsResponse }
  | { kind: "none" }
  | { kind: "need_bairro" }
  | { kind: "alarme" };

export interface Coords {
  lat: number;
  lng: number;
}

export const UPA_FALLBACK_NOTE =
  "Não temos atendimento confirmado para este serviço agora. Mostramos a UPA aberta 24 horas mais perto.";

const MOTIVOS: MotivoBusca[] = [
  "ofertas_elegiveis",
  "fluxo_alarme",
  "bairro_necessario",
  "sem_oferta_confirmada",
];

type Json = Record<string, unknown>;

function isObject(v: unknown): v is Json {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function isText(v: unknown): v is string {
  return typeof v === "string" && v.length > 0;
}

// ---------- bairro ----------

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Ex.: slugify("Bancários") -> "bancarios"; "José Américo" -> "jose-americo". */
export function slugify(name: string): string {
  return normalize(name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/** Lê o corpo de GET /api/neighborhoods; formato inesperado vira null. */
export function parseBairros(json: unknown): BairroBackend[] | null {
  if (!isObject(json) || !Array.isArray(json.bairros)) return null;
  const ok = json.bairros.every(
    (b) => isObject(b) && isText(b.id) && isText(b.nome) && isNumber(b.lat) && isNumber(b.lng),
  );
  return ok ? (json.bairros as BairroBackend[]) : null;
}

/** Acha o bairro pelo nome da UI; sem lista, cai no slug do nome (bairroId sem coordenadas). */
export function resolveBairro(nome: string, bairros: BairroBackend[] | null): { id: string; coords: Coords | null } {
  const found = bairros?.find((b) => normalize(b.nome) === normalize(nome) || b.id === slugify(nome));
  if (found) return { id: found.id, coords: { lat: found.lat, lng: found.lng } };
  return { id: slugify(nome), coords: null };
}

/** Coordenadas conhecidas da origem: o GPS ou o centro do bairro. */
export function originCoords(origem: Origem, bairroCoords: Coords | null): Coords | null {
  return origem.tipo === "gps" ? { lat: origem.lat, lng: origem.lng } : bairroCoords;
}

// ---------- distância ----------

/** Distância em km entre dois pontos (fórmula de Haversine), 1 casa decimal. */
export function haversineKm(from: Coords, to: Coords): number {
  const rad = (deg: number): number => (deg * Math.PI) / 180;
  const dLat = rad(to.lat - from.lat);
  const dLng = rad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(to.lat)) * Math.sin(dLng / 2) ** 2;
  const km = 2 * 6371 * Math.asin(Math.sqrt(Math.min(1, a)));
  return Math.round(km * 10) / 10;
}

// ---------- unidades ----------

/** Valida o formato mínimo de GET /api/units/recommendations. */
export function parseBusca(json: unknown): BuscaOfertasBackend | null {
  if (!isObject(json) || !MOTIVOS.includes(json.motivo as MotivoBusca)) return null;
  if (!Array.isArray(json.candidatos)) return null;
  const valid = json.candidatos.every(
    (c) =>
      isObject(c) &&
      (c.distanciaKm === null || isNumber(c.distanciaKm)) &&
      isObject(c.unidade) &&
      isText(c.unidade.id) &&
      isText(c.unidade.nome) &&
      isNumber(c.unidade.lat) &&
      isNumber(c.unidade.lng) &&
      Array.isArray(c.unidade.ofertas),
  );
  return valid ? (json as unknown as BuscaOfertasBackend) : null;
}

function mapTipo(tipo: string): TipoUnidade | null {
  return tipo === "usf" || tipo === "upa" || tipo === "hospital" ? tipo : null;
}

function mapPerfil(perfil: string): Perfil {
  const p = normalize(perfil);
  if (p.includes("trauma")) return "trauma";
  if (p.includes("pediatr")) return "pediatria";
  if (p.includes("obstet") || p.includes("matern")) return "obstetricia";
  return "geral";
}

// A oferta é o que tem fila e horário; escolhemos a que bate com o serviço pedido.
function pickOferta(ofertas: OfertaBackend[], servico: Servico): OfertaBackend | null {
  return ofertas.find((o) => o.servico === servico) ?? ofertas[0] ?? null;
}

const NO_HORARIO: Unidade["horario"] = { dias: [], abre: "", fecha: "" };

function minutesUntilOpening(faixa: { dias: number[]; abre: string }, agora: Date): number {
  const clock = recifeClock(agora);
  const [h, m] = faixa.abre.split(":").map(Number);
  const opens = (h || 0) * 60 + (m || 0);
  const waits = faixa.dias.map((day) => {
    const offset = (day - clock.day + 7) % 7;
    const wait = offset * 1440 + opens - clock.minutes;
    return wait >= 0 ? wait : wait + 7 * 1440;
  });
  return waits.length ? Math.min(...waits) : Number.POSITIVE_INFINITY;
}

function isInside(faixa: { dias: number[]; abre: string; fecha: string }, agora: Date): boolean {
  const clock = recifeClock(agora);
  const toMin = (t: string): number => {
    const [h, m] = t.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };
  return faixa.dias.includes(clock.day) && clock.minutes >= toMin(faixa.abre) && clock.minutes < toMin(faixa.fecha);
}

/**
 * A UI mostra uma faixa só. Escolhe a que está valendo agora; se nenhuma, a que abre primeiro.
 * Ex.: duas faixas (manhã e tarde) às 10h -> a da manhã.
 */
export function collapseHorario(horario: HorarioBackend | null, agora: Date): Unidade["horario"] {
  if (!horario) return NO_HORARIO;
  if ("24h" in horario) return { "24h": true };
  const faixas = horario.faixas;
  if (faixas.length === 0) return NO_HORARIO;
  const current = faixas.find((f) => isInside(f, agora));
  if (current) return current;
  return [...faixas].sort((a, b) => minutesUntilOpening(a, agora) - minutesUntilOpening(b, agora))[0];
}

/**
 * Unidade da UI. `id` é o id da OFERTA (`unidade:servico`): é com ele que se consulta e se relata
 * o movimento, então o resto da tela não precisa conhecer a diferença.
 */
export function toUiUnit(raw: UnidadeBackend, servico: Servico, agora: Date): Unidade | null {
  const tipo = mapTipo(raw.tipo);
  const oferta = pickOferta(raw.ofertas, servico);
  if (!tipo || !oferta) return null;
  return {
    id: oferta.id,
    nome: raw.nome,
    tipo,
    perfil: mapPerfil(oferta.perfil),
    endereco: raw.endereco ?? "Endereço não informado",
    bairro: raw.bairro,
    lat: raw.lat,
    lng: raw.lng,
    horario: collapseHorario(oferta.horario, agora),
    // `raw.fonte` é texto legível; `oferta.fonte` costuma ser uma URL longa.
    fonte: raw.fonte || oferta.fonte,
    verificado: !raw.dadosPendentes && oferta.verificadaEm !== null,
  };
}

interface Candidate {
  unidade: Unidade;
  distanciaKm: number;
  comoChegarUrl: string;
}

function toCandidates(busca: BuscaOfertasBackend, servico: Servico, from: Coords | null, agora: Date): Candidate[] {
  const list: Candidate[] = [];
  for (const c of busca.candidatos) {
    const unidade = toUiUnit(c.unidade, servico, agora);
    if (!unidade) continue;
    const km = c.distanciaKm ?? (from ? haversineKm(from, unidade) : Number.NaN);
    list.push({ unidade, distanciaKm: km, comoChegarUrl: c.unidade.comoChegarUrl ?? directionsUrl(unidade.lat, unidade.lng) });
  }
  // Sem distância do servidor (GPS), a ordem do backend não vale: ordenamos pelo cálculo local.
  return list.sort((a, b) => (a.distanciaKm || 0) - (b.distanciaKm || 0));
}

export interface LookupContext {
  servico: Servico;
  /** GPS ou centro do bairro; null quando nenhum dos dois é conhecido. */
  from: Coords | null;
  /** true quando a distância parte do centro do bairro (aproximada). */
  approximate: boolean;
  agora: Date;
}

function motivoFor(approximate: boolean): string {
  return approximate
    ? "Aberta agora. Distância aproximada, a partir do centro do bairro."
    : "Aberta agora e a mais perto de você.";
}

function toUnitsResponse(list: Candidate[], ctx: LookupContext, fallback?: string): UnitsResponse {
  const [first, ...rest] = list;
  return {
    unidade: first.unidade,
    distanciaKm: first.distanciaKm,
    abertaAgora: true, // o backend só devolve ofertas abertas
    motivo: motivoFor(ctx.approximate),
    fallback,
    comoChegarUrl: first.comoChegarUrl,
    alternativas: rest.slice(0, 2).map((c) => ({ unidade: c.unidade, distanciaKm: c.distanciaKm })),
  };
}

/** Converte a busca do backend em `UnitsLookup`. Ex.: motivo "bairro_necessario" -> { kind: "need_bairro" }. */
export function toUnitsLookup(busca: BuscaOfertasBackend, ctx: LookupContext): UnitsLookup {
  if (busca.motivo === "fluxo_alarme") return { kind: "alarme" };
  if (busca.motivo === "bairro_necessario") return { kind: "need_bairro" };
  const list = toCandidates(busca, ctx.servico, ctx.from, ctx.agora);
  if (list.length === 0) return { kind: "none" };
  return { kind: "ok", units: toUnitsResponse(list, ctx) };
}

/** Só UPA 24h serve de saída quando falta oferta confirmada; devolve `none` se não houver. */
export function toUpaFallbackLookup(busca: BuscaOfertasBackend, ctx: LookupContext): UnitsLookup {
  const upaCtx = { ...ctx, servico: "upa" as const };
  const only24h = toCandidates(busca, "upa", ctx.from, ctx.agora).filter((c) => "24h" in c.unidade.horario);
  if (only24h.length === 0) return { kind: "none" };
  return { kind: "ok", units: toUnitsResponse(only24h, upaCtx, UPA_FALLBACK_NOTE) };
}

// ---------- fila ----------

const NIVEL_BY_CATEGORIA: Record<CategoriaFila, NivelFila> = {
  pouca_gente: "curta",
  normal: "media",
  muito_cheia: "longa",
};

const CATEGORIA_BY_NIVEL: Record<NivelFila, CategoriaFila> = {
  curta: "pouca_gente",
  media: "normal",
  longa: "muito_cheia",
};

/** Valida o formato mínimo de GET /api/queue?ofertaId=. */
export function parseFila(json: unknown): ConsultaFilaBackend | null {
  if (!isObject(json) || !isObject(json.agregado)) return null;
  const a = json.agregado;
  const estados = ["recente", "historico", "indisponivel"];
  const valid =
    estados.includes(a.estado as string) &&
    (a.categoria === null || (typeof a.categoria === "string" && a.categoria in NIVEL_BY_CATEGORIA)) &&
    isNumber(a.amostra) &&
    typeof a.simulacao === "boolean";
  return valid ? (json as unknown as ConsultaFilaBackend) : null;
}

/** Agregado do backend -> `QueueStatus` da UI. Sem categoria, nunca inventa nível: vira indisponível. */
export function toQueueStatus(consulta: ConsultaFilaBackend): QueueStatus {
  const { estado, categoria, amostra, simulacao } = consulta.agregado;
  if (estado === "indisponivel" || categoria === null) return { estado: "indisponivel" };
  const nivel = NIVEL_BY_CATEGORIA[categoria];
  if (estado === "historico") return { estado: "historico", nivel, simulacao };
  return { estado: "recente", nivel, relatos: amostra, simulacao };
}

/**
 * Corpo do POST /api/queue: movimento e tempo até o atendimento vão juntos, num relato só.
 * Só é enviado depois de "Já fui atendido", por isso `atendido`. `tempoNaUnidade` null = pergunta pulada.
 * Ex.: buildQueueReportBody("upa-1:upa", "media", hash, "30_a_59_min").categoria -> "normal"
 */
export function buildQueueReportBody(
  ofertaId: string,
  nivel: NivelFila,
  deviceHash: string,
  tempoNaUnidade: TempoNaUnidade | null,
): RelatoFilaBody {
  return { ofertaId, categoria: CATEGORIA_BY_NIVEL[nivel], statusAtendimento: "atendido", tempoNaUnidade, deviceHash };
}

/**
 * Identifica "o mesmo relato" para reaproveitar a chave de idempotência num reenvio. Inclui o tempo:
 * o backend responde 409 se a mesma chave chegar com corpo diferente.
 * Ex.: reportAttemptKey(body) -> "upa-1:upa|normal|30_a_59_min|<hash>"
 */
export function reportAttemptKey(body: RelatoFilaBody): string {
  return [body.ofertaId, body.categoria, body.tempoNaUnidade ?? "sem_tempo", body.deviceHash].join("|");
}

/** 201/200 -> ok; 429 -> limite; 409, 400, 404, 503 e o resto -> erro. */
export function outcomeFromStatus(status: number): QueueReportOutcome {
  if (status === 201 || status === 200) return "ok";
  return status === 429 ? "limite" : "erro";
}

/** Chaves de idempotência por tentativa: reaproveita a chave se o reenvio é do mesmo relato. */
export class IdempotencyKeys {
  private readonly keys = new Map<string, string>();

  constructor(private readonly newKey: () => string) {}

  /** Ex.: keys.forAttempt("upa:upa-1|normal|abc") devolve sempre a mesma chave até `release`. */
  forAttempt(attempt: string): string {
    const existing = this.keys.get(attempt);
    if (existing) return existing;
    const created = this.newKey();
    this.keys.set(attempt, created);
    return created;
  }

  /** Chamar quando o servidor respondeu de forma definitiva (qualquer status HTTP). */
  release(attempt: string): void {
    this.keys.delete(attempt);
  }
}
