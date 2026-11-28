// MOCK-FALLBACK: dados de exemplo usados só quando a rota ainda não existe (404 sem JSON).
// Baseado em docs/triage-test-cases.md e nos dados reais de drafts/units.csv.
import type {
  QueueStatus,
  Servico,
  SummaryRequest,
  SummaryResponse,
  TriageRequest,
  TriageResponse,
  Unidade,
  UnitsResponse,
} from "./contracts";

type ServicoMock = "usf" | "upa" | "hospital";

const FONTE = "OpenStreetMap";

function directionsUrl(u: Pick<Unidade, "lat" | "lng">): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${u.lat},${u.lng}`;
}

const SEG_SEX = [1, 2, 3, 4, 5];

const UPA_BANCARIOS: Unidade = {
  id: "upa-bancarios",
  nome: "UPA Bancários (Dr. Luiz Lindbergh Farias)",
  tipo: "upa",
  perfil: "geral",
  endereco: "R. Empresário João Rodrigues Alves, s/n",
  bairro: "Bancários",
  lat: -7.14829,
  lng: -34.84237,
  horario: { "24h": true },
  fonte: FONTE,
  verificado: true,
};

const UPA_VALENTINA: Unidade = {
  id: "upa-valentina",
  nome: "UPA Valentina (Célio Pires de Sá)",
  tipo: "upa",
  perfil: "geral",
  endereco: "R. Estevão Lopes Galvão, s/n",
  bairro: "Valentina Figueiredo",
  lat: -7.19854,
  lng: -34.84621,
  horario: { "24h": true },
  fonte: FONTE,
  verificado: true,
};

const USF_COLIBRIS: Unidade = {
  id: "usf-colibris-i",
  nome: "USF Colibris I",
  tipo: "usf",
  perfil: "geral",
  endereco: "R. José Cândido da Silva",
  bairro: "José Américo",
  lat: -7.16513,
  lng: -34.84801,
  horario: { dias: SEG_SEX, abre: "08:00", fecha: "16:00" },
  fonte: FONTE,
  verificado: false,
};

const USF_VILA_SAUDE: Unidade = {
  id: "usf-vila-saude",
  nome: "USF Vila Saúde",
  tipo: "usf",
  perfil: "geral",
  endereco: "R. Eng. Sérgio Rubens de Albuquerque",
  bairro: "Cristo Redentor",
  lat: -7.16118,
  lng: -34.87692,
  horario: { dias: SEG_SEX, abre: "08:00", fecha: "17:00" },
  fonte: FONTE,
  verificado: true,
};

const HOSPITAL_TRAUMA: Unidade = {
  id: "hospital-trauma-hlucena",
  nome: "Hospital de Emergência e Trauma Senador Humberto Lucena",
  tipo: "hospital",
  perfil: "trauma",
  endereco: "Av. Orestes Lisboa, s/n",
  bairro: "Pedro Gondim",
  lat: -7.11643,
  lng: -34.84299,
  horario: { "24h": true },
  fonte: FONTE,
  verificado: false,
};

function buildUnits(
  principal: Unidade,
  distanciaKm: number,
  motivo: string,
  alternativa?: { unidade: Unidade; distanciaKm: number },
): UnitsResponse {
  return {
    unidade: principal,
    distanciaKm,
    abertaAgora: true,
    motivo,
    comoChegarUrl: directionsUrl(principal),
    alternativas: alternativa ? [alternativa] : [],
  };
}

export const MOCK_UNITS: Record<ServicoMock, UnitsResponse> = {
  upa: buildUnits(UPA_BANCARIOS, 2.1, "UPA aberta 24h mais próxima (2,1 km)", {
    unidade: UPA_VALENTINA,
    distanciaKm: 6.8,
  }),
  usf: buildUnits(USF_COLIBRIS, 1.4, "Posto de saúde aberto mais próximo (1,4 km)", {
    unidade: USF_VILA_SAUDE,
    distanciaKm: 4.9,
  }),
  hospital: buildUnits(HOSPITAL_TRAUMA, 3.5, "Hospital aberto 24h mais próximo (3,5 km)"),
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function minutesOf(hhmm: string): number {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Dia da semana (0=dom) e minutos desde 00:00 em America/Recife. */
function recifeClock(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Recife",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: WEEKDAYS.indexOf(pick("weekday")),
    minutes: Number(pick("hour")) * 60 + Number(pick("minute")),
  };
}

/** Aberta agora segundo o horário da unidade, no fuso de Recife. */
export function isOpenAt(horario: Unidade["horario"], now: Date): boolean {
  if ("24h" in horario) return true;
  const { day, minutes } = recifeClock(now);
  return (
    horario.dias.includes(day) &&
    minutes >= minutesOf(horario.abre) &&
    minutes < minutesOf(horario.fecha)
  );
}

const USF_CLOSED_FALLBACK = "Nenhuma USF aberta agora; indicamos a UPA.";

/**
 * pediatria/maternidade usam o hospital geral no mock; samu cai em UPA (a tela vai para /alarme).
 * USF fechada vira UPA com aviso, como o servidor faria (docs/api.md), em vez de "Aberto" num sábado.
 */
export function mockUnits(servico: Servico, now: Date = new Date()): UnitsResponse {
  if (servico === "usf") {
    if (isOpenAt(USF_COLIBRIS.horario, now)) return MOCK_UNITS.usf;
    return { ...MOCK_UNITS.upa, fallback: USF_CLOSED_FALLBACK };
  }
  if (servico === "upa" || servico === "samu") return MOCK_UNITS.upa;
  return MOCK_UNITS.hospital;
}

// Bate com o roteiro da demo.
export const MOCK_QUEUE: QueueStatus = {
  estado: "recente",
  nivel: "media",
  relatos: 4,
  simulacao: true,
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

type Passo = { pergunta: string; opcoes: string[] };

const PASSOS_FEBRE: Passo[] = [
  { pergunta: "Tem manchas na pele ou sangramento?", opcoes: ["Sim", "Não"] },
  { pergunta: "Está conseguindo beber líquido?", opcoes: ["Bem", "Pouco", "Nada"] },
];
const PASSOS_RESFRIADO: Passo[] = [{ pergunta: "Está com febre?", opcoes: ["Sim", "Não"] }];
const PASSOS_GENERICO: Passo[] = [
  { pergunta: "Há quanto tempo começou?", opcoes: ["Hoje", "Há 1 a 3 dias", "Mais de 3 dias"] },
];

function escolherPassos(relato: string): { passos: Passo[]; tipo: "febre" | "resfriado" | "generico" } {
  const texto = normalize(relato);
  // Resfriado primeiro: o caso 4 diz "sem febre" e não pode cair no caso 7.
  if (texto.includes("nariz") || texto.includes("garganta")) {
    return { passos: PASSOS_RESFRIADO, tipo: "resfriado" };
  }
  if (texto.includes("febre")) return { passos: PASSOS_FEBRE, tipo: "febre" };
  return { passos: PASSOS_GENERICO, tipo: "generico" };
}

function resultadoMock(tipo: "febre" | "resfriado" | "generico"): TriageResponse {
  if (tipo === "resfriado") {
    return {
      tipo: "resultado",
      urgencia: "nao_urgente",
      servico: "usf",
      justificativa: "Sintomas leves de resfriado podem ser vistos no posto de saúde.",
      demo: true,
    };
  }
  const justificativa =
    tipo === "febre"
      ? "Febre alta há dias com vômito precisa de avaliação hoje."
      : "Pelo que você contou, é melhor ser avaliado hoje.";
  return { tipo: "resultado", urgencia: "urgente", servico: "upa", justificativa, demo: true };
}

/** Resposta roteirizada: uma pergunta por turno já respondido, depois resultado. */
export function mockTriage(req: TriageRequest): TriageResponse {
  const { passos, tipo } = escolherPassos(req.relato);
  const proximo = passos[req.turnos.length];
  if (!proximo) return resultadoMock(tipo);
  return { tipo: "pergunta", pergunta: proximo.pergunta, opcoes: proximo.opcoes };
}

/** Texto fixo curto; Frente 2 troca por buildLocalSummary (ver docs/ux-plan.md §5). */
export function mockSummary(req: SummaryRequest): SummaryResponse {
  const resumo = [
    `Queixa principal: ${req.relato.trim()}`,
    `Classificação sugerida pelo app: ${req.urgencia.replace("_", " ")} (não é diagnóstico)`,
  ].join("\n");
  return { resumo, demo: true };
}
