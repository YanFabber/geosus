import type { TempoNaUnidade } from "./backend-types";
import type {
  NivelFila,
  Perfil,
  QueueStatus,
  Servico,
  ServicoFila,
  Urgencia,
} from "./contracts";

export const QUEUE_PRIORITY_NOTE =
  "Caso grave é atendido primeiro, mesmo com a unidade cheia.";

export const QUEUE_UNAVAILABLE_LINE = "Movimento: sem dados suficientes agora";

export const SIMULATION_LABEL = "Simulação";

// Abaixo disso o dado é fraco demais para parecer certeza (docs/pesquisa-movimento-p2p.md, seção 4.3).
const FEW_REPORTS_BELOW = 3;

const LEVEL_LABEL: Record<NivelFila, string> = {
  curta: "Pouca gente",
  media: "Normal",
  longa: "Muito cheia",
};

const LEVEL_PEOPLE: Record<NivelFila, 1 | 2 | 3> = { curta: 1, media: 2, longa: 3 };

/**
 * Faixas do 2º passo do relato ("Quanto tempo levou até ser atendido?"), na ordem da tela.
 * `value` é o `tempoNaUnidade` do POST /api/queue (docs/proposta-refinada.md, item 3: o tempo é mais útil que "cheio ou vazio").
 */
export const QUEUE_TIME_OPTIONS: readonly { value: TempoNaUnidade; label: string }[] = [
  { value: "menos_de_30_min", label: "Menos de 30 min" },
  { value: "30_a_59_min", label: "30 a 59 min" },
  { value: "1_a_2_horas", label: "1 a 2 horas" },
  { value: "2_horas_ou_mais", label: "2 horas ou mais" },
];

/** Rótulo do nível. Ex.: queueLevelLabel("media") -> "Normal". */
export function queueLevelLabel(nivel: NivelFila): string {
  return LEVEL_LABEL[nivel];
}

/** Quantos bonecos o ícone mostra (1, 2 ou 3). */
export function queueLevelPeople(nivel: NivelFila): 1 | 2 | 3 {
  return LEVEL_PEOPLE[nivel];
}

/** Linha de movimento com recência e nº de relatos. Ex.: "Movimento: Normal · 4 relatos nos últimos 30 min". */
export function queueLine(status: QueueStatus): string {
  if (status.estado === "indisponivel") return QUEUE_UNAVAILABLE_LINE;
  const label = queueLevelLabel(status.nivel);
  if (status.estado === "historico") {
    return `Movimento: geralmente ${label.toLowerCase()} neste horário`;
  }
  const reports = status.relatos === 1 ? "1 relato" : `${status.relatos} relatos`;
  const weak = status.relatos < FEW_REPORTS_BELOW ? " (poucos dados)" : "";
  return `Movimento: ${label} · ${reports} nos últimos 30 min${weak}`;
}

/** Só o dado simulado leva etiqueta (AGENTS.md, regra 8). */
export function isSimulatedQueue(status: QueueStatus): boolean {
  return status.estado !== "indisponivel" && status.simulacao;
}

/** Fila de serviço usada pela API. Ex.: toServicoFila("maternidade", "obstetricia") -> "obstetricia". */
export function toServicoFila(servico: Servico, perfil: Perfil): ServicoFila {
  if (servico === "pediatria") return "pediatria";
  if (servico === "maternidade") return "obstetricia";
  if (perfil === "trauma") return "trauma";
  return "clinica_geral";
}

interface QueueVisibilityInput {
  abertaAgora: boolean;
  urgencia: Urgencia;
  servico: Servico;
}

/**
 * Movimento é sinal secundário: quem tem alarme/emergência vê o 192, não a fila,
 * e unidade fechada nunca recebe lotação.
 */
export function shouldShowQueue({ abertaAgora, urgencia, servico }: QueueVisibilityInput): boolean {
  if (!abertaAgora) return false;
  return urgencia !== "emergencia" && servico !== "samu";
}
