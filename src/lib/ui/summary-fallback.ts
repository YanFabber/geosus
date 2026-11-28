import type { SummaryRequest, SummaryResponse, Turno, Urgencia } from "./provisional-contracts";

const MAX_COMPLAINT_CHARS = 280;
const NOT_INFORMED = "não informado";

const URGENCY_LABEL: Record<Urgencia, string> = {
  nao_urgente: "não urgente",
  urgente: "urgente",
  emergencia: "emergência",
};

// Perguntas sobre duração/início; a resposta vira a linha "Início".
const ONSET_QUESTION = /quanto tempo|desde quando|come[cç]ou|in[ií]cio|h[aá] quanto/i;

/**
 * Resumo para a recepção montado no aparelho, no formato de docs/api.md.
 * Só reorganiza o que a pessoa disse; não infere nem diagnostica.
 * Ex.: buildLocalSummary({ relato: "febre há 3 dias", turnos: [], urgencia: "urgente" }).resumo
 */
export function buildLocalSummary(req: SummaryRequest): SummaryResponse {
  const onset = req.turnos.find((t) => ONSET_QUESTION.test(t.pergunta));
  const others = req.turnos.filter((t) => t !== onset);
  const lines = [
    `Queixa principal: ${compact(req.relato) || NOT_INFORMED}`,
    `Início: ${onset ? compact(onset.resposta) || NOT_INFORMED : NOT_INFORMED}`,
    "Informações relatadas:",
    ...reportedLines(others),
    `Classificação sugerida pelo app: ${URGENCY_LABEL[req.urgencia]} (não é diagnóstico)`,
  ];
  return { resumo: lines.join("\n"), demo: false };
}

function reportedLines(turnos: Turno[]): string[] {
  if (turnos.length === 0) return ["• Nada além do que está na queixa principal."];
  return turnos.map((t) => `• ${compact(t.pergunta)} ${compact(t.resposta)}`);
}

function compact(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > MAX_COMPLAINT_CHARS ? `${flat.slice(0, MAX_COMPLAINT_CHARS - 1)}…` : flat;
}
