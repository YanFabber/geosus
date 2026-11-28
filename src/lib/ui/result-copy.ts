import type { Servico, TipoUnidade, Unidade } from "./contracts";

// Papel D confirma a data da conferência da lista de unidades.
export const LIST_CHECKED_AT = "27/11/2026";

export const UNVERIFIED_NOTE =
  "Dados de fonte pública. Se puder, confirme por telefone antes de ir.";

export const DECISION_FOOTER = "Orientação, não diagnóstico. Em caso de piora, ligue 192.";

export const SAFE_FALLBACK_SUBTITLE =
  "Não conseguimos avaliar com segurança agora. Por precaução, procure uma UPA.";

export interface ResultTitle {
  titulo: string;
  subtitulo: string;
}

const TITLES: Record<Exclude<Servico, "samu">, ResultTitle> = {
  usf: {
    titulo: "Procure um posto de saúde (USF)",
    subtitulo: "Pelo que você contou, o posto de saúde pode atender você.",
  },
  upa: {
    titulo: "Vá a uma UPA hoje",
    subtitulo: "Pelo que você contou, é melhor ser atendido hoje.",
  },
  hospital: {
    titulo: "Vá a um hospital",
    subtitulo: "Pelo que você contou, o hospital é o lugar mais indicado.",
  },
  pediatria: {
    titulo: "Leve a criança para atendimento hoje",
    subtitulo: "Indicamos um lugar que atende crianças.",
  },
  maternidade: {
    titulo: "Vá a uma maternidade",
    subtitulo: "Indicamos uma maternidade aberta.",
  },
};

// SAMU nunca chega aqui (ResultView manda para /alarme); título só garante tipo total.
const SAMU_TITLE: ResultTitle = {
  titulo: "Ligue 192 agora",
  subtitulo: "Pelo que você contou, é melhor pedir ajuda agora.",
};

/** Título e subtítulo por serviço. Ex.: resultTitle("upa").titulo -> "Vá a uma UPA hoje". */
export function resultTitle(servico: Servico): ResultTitle {
  return servico === "samu" ? SAMU_TITLE : TITLES[servico];
}

// Fonte de verdade clínica: docs/red-flags.md. Se src/lib/redflags.ts passar a exportar rótulos, usar os de lá.
export const CALL_192_SIGNS: readonly string[] = [
  "Dor ou aperto no peito",
  "Falta de ar forte",
  "Boca torta, fala enrolada ou braço fraco",
  "Desmaio, convulsão ou muita sonolência",
  "Sangramento que não para",
];

export const GO_TO_UPA_SIGNS: readonly string[] = [
  "Febre alta que não baixa",
  "Vômito que não para ou não consegue beber água",
  "Dor forte que piora",
  "Você ficar em dúvida",
];

/** Lista "Vá à UPA hoje se tiver" só para quem foi indicado a uma USF. */
export function goToUpaSigns(servico: Servico): readonly string[] {
  return servico === "usf" ? GO_TO_UPA_SIGNS : [];
}

/** Nome curto para títulos e frases. Ex.: "UPA Bancários (Dr. Luiz Lindbergh Farias)" -> "UPA Bancários". */
export function shortUnitName(nome: string): string {
  const short = nome.replace(/\s*\([^)]*\)\s*$/, "").trim();
  return short || nome;
}

/**
 * Frase para o leitor de tela quando a busca termina (a lista aparece sem o foco se mover).
 * Ex.: searchAnnouncement("ok", 2) -> "Encontramos 2 opções de atendimento."
 */
export function searchAnnouncement(
  status: "loading" | "ok" | "none" | "needBairro" | "alarm" | "error",
  unitCount: number,
): string {
  if (status === "ok") {
    return unitCount === 1 ? "Encontramos 1 opção de atendimento." : `Encontramos ${unitCount} opções de atendimento.`;
  }
  if (status === "none") return "Não achamos atendimento confirmado agora para o seu caso.";
  if (status === "needBairro") return "Escolha o seu bairro para ver o posto de saúde.";
  if (status === "error") return "Não conseguimos carregar as unidades.";
  return "";
}

const TYPE_LABEL: Record<TipoUnidade, string> = {
  usf: "Posto de saúde",
  upa: "UPA",
  hospital: "Hospital",
};

/** Ex.: unitTypeLabel("usf") -> "Posto de saúde". */
export function unitTypeLabel(tipo: TipoUnidade): string {
  return TYPE_LABEL[tipo];
}

export function unitServiceLine(unidade: Unidade): string {
  if (unidade.perfil === "pediatria") return "Atendimento pediátrico";
  if (unidade.perfil === "obstetricia") return "Atendimento obstétrico";
  if (unidade.perfil === "trauma") return "Atendimento de urgência em trauma";
  if (unidade.tipo === "usf") return "Atendimento de atenção primária";
  if (unidade.tipo === "upa") return "Pronto atendimento";
  return "Atendimento hospitalar";
}

/** Ex.: formatDistance(2.1) -> "2,1 km". */
export function formatDistance(km: number): string {
  if (!Number.isFinite(km)) return "Distância não calculada";
  return `${km.toFixed(1).replace(".", ",")} km`;
}

/** Estimativa urbana grosseira pela distância em linha reta, em faixas de cinco minutos. */
export function formatDrivingEstimate(km: number): string | null {
  if (!Number.isFinite(km) || km < 0 || km > 20) return null;

  // Velocidades efetivas sobre a distância em linha reta para um trajeto urbano.
  const fasterMinutes = (km / 25) * 60;
  const slowerMinutes = (km / 15) * 60;
  const minimum = Math.floor(fasterMinutes / 5) * 5;
  const maximum = Math.max(5, Math.ceil(slowerMinutes / 5) * 5);

  return minimum === 0 ? `Até ${maximum} min de carro` : `${minimum}–${maximum} min de carro`;
}

/** Ex.: sourceLine("OpenStreetMap") -> "Fonte: OpenStreetMap · lista conferida em 27/11/2026". */
export function sourceLine(fonte: string): string {
  const name = fonte.trim();
  const checked = `lista conferida em ${LIST_CHECKED_AT}`;
  return name ? `Fonte: ${name} · ${checked}` : `Fonte: ${checked}`;
}

const WEEKDAY_SHORT = ["dom.", "seg.", "ter.", "qua.", "qui.", "sex.", "sáb."];

interface RecifeClock {
  day: number;
  minutes: number;
}

const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Dia da semana (0=dom) e minutos desde 00:00 em America/Recife (AGENTS.md: fuso do "aberto agora"). */
export function recifeClock(agora: Date): RecifeClock {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Recife",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(agora);
  const pick = (type: string): string => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: WEEKDAY_INDEX[pick("weekday")] ?? 0,
    minutes: Number(pick("hour")) * 60 + Number(pick("minute")),
  };
}

/** Ex.: formatHour("17:00") -> "17h"; formatHour("07:30") -> "7h30". */
export function formatHour(hhmm: string): string {
  const match = /^(\d{1,2}):(\d{2})/.exec(hhmm);
  if (!match) return hhmm;
  const hour = String(Number(match[1]));
  return match[2] === "00" ? `${hour}h` : `${hour}h${match[2]}`;
}

function toMinutes(hhmm: string): number {
  const match = /^(\d{1,2}):(\d{2})/.exec(hhmm);
  return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
}

function nextOpeningLabel(horario: { dias: number[]; abre: string }, agora: Date): string {
  const clock = recifeClock(agora);
  const hour = formatHour(horario.abre);
  if (horario.dias.includes(clock.day) && clock.minutes < toMinutes(horario.abre)) {
    return `abre hoje às ${hour}`;
  }
  for (let offset = 1; offset <= 7; offset++) {
    const day = (clock.day + offset) % 7;
    if (!horario.dias.includes(day)) continue;
    const when = offset === 1 ? "amanhã" : WEEKDAY_SHORT[day];
    return `abre ${when} às ${hour}`;
  }
  return "";
}

/**
 * Linha de horário do cartão.
 * Ex.: "Aberta 24h" · "Aberto até 17h" · "Fechado agora · abre seg. às 7h".
 */
export function openingLine(unidade: Unidade, abertaAgora: boolean, agora: Date): string {
  const feminine = unidade.tipo === "upa";
  const horario = unidade.horario;
  if ("24h" in horario) return feminine ? "Aberta 24h" : "Aberto 24h";
  const gender = feminine ? "Aberta" : "Aberto";
  if (abertaAgora) return horario.fecha ? `${gender} até ${formatHour(horario.fecha)}` : `${gender} agora`;
  const next = nextOpeningLabel(horario, agora);
  return next ? `Fechado agora · ${next}` : "Fechado agora";
}

/** Aberta neste instante (fuso de Recife)? Usada nas alternativas, que a API devolve sem `abertaAgora`. */
export function isOpenNow(unidade: Unidade, agora: Date): boolean {
  const horario = unidade.horario;
  if ("24h" in horario) return true;
  const clock = recifeClock(agora);
  if (!horario.dias.includes(clock.day)) return false;
  return clock.minutes >= toMinutes(horario.abre) && clock.minutes < toMinutes(horario.fecha);
}

/** Cabeçalho do cartão. Ex.: "UPA · Aberta 24h". */
export function unitKindLine(unidade: Unidade, abertaAgora: boolean, agora: Date): string {
  return `${unitTypeLabel(unidade.tipo)} · ${openingLine(unidade, abertaAgora, agora)}`;
}
