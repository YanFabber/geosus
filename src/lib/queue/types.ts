import { z } from "zod";
import { ofertaId } from "../units/types";

export const category = z.enum(["pouca_gente", "normal", "muito_cheia"]);
const status = z.enum(["aguardando", "atendido", "nao_informado"]);
const timeAtUnit = z.enum(["menos_de_30_min", "30_a_59_min", "1_a_2_horas", "2_horas_ou_mais"]);
const deviceHash = z.string().regex(/^[a-f0-9]{64}$/);

export const createReport = z.strictObject({
  ofertaId,
  categoria: category,
  statusAtendimento: status.default("nao_informado"),
  tempoNaUnidade: timeAtUnit.nullable().default(null),
  deviceHash,
});

export const updateReport = z.strictObject({
  statusAtendimento: z.literal("atendido"),
  deviceHash,
});

export type ReportInput = z.infer<typeof createReport> & { chaveIdempotencia: string };
export type Category = z.infer<typeof category>;

export type QueueReport = ReportInput & {
  id: string;
  statusInicial: z.infer<typeof status>;
  criadoEm: string;
  statusAtualizadoEm: string;
};

export type WriteResult =
  | { outcome: "created" | "replay"; report: QueueReport }
  | { outcome: "conflict" | "rate_limited" };

export type RelatoPublico = Pick<
  QueueReport,
  "id" | "ofertaId" | "categoria" | "statusAtendimento" | "tempoNaUnidade" | "criadoEm" | "statusAtualizadoEm"
> & { apelido: string };

export type AgregadoFila = {
  estado: "recente" | "historico" | "indisponivel";
  categoria: Category | null;
  amostra: number;
  janela: "ultimos_30_min" | "mesma_faixa_8_semanas";
  atualizadoEm: string;
  simulacao: boolean;
};

export type ConsultaFilaResponse = { agregado: AgregadoFila; relatos: RelatoPublico[] };
export type MutacaoFilaResponse = ConsultaFilaResponse & { relato: RelatoPublico };
