import { z } from "zod";
import type { AgregadoFila, Category } from "../queue/types";

export const tipoUnidade = z.enum(["usf", "upa", "hospital", "caps"]);
export const servicoBusca = z.enum([
  "usf", "upa", "hospital", "trauma", "pediatria", "maternidade", "caps", "samu",
]);
export const bairroId = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const ofertaId = z.string().max(180).regex(/^[a-z0-9-]+:[a-z0-9-]+$/);

export type ServicoBusca = z.infer<typeof servicoBusca>;
export type Horario =
  | { "24h": true }
  | { faixas: { dias: number[]; abre: string; fecha: string }[] };

export type Oferta = {
  id: string;
  servico: Exclude<ServicoBusca, "samu">;
  perfil: string;
  acesso: "porta_aberta" | "territorio" | "agendamento" | "regulacao" | null;
  atendeSUS: boolean | null;
  bairrosCobertos: string[] | null;
  horario: Horario | null;
  fonte: string;
  verificadaEm: string | null;
};

export type Unidade = {
  id: string;
  nome: string;
  tipo: z.infer<typeof tipoUnidade>;
  naturezaJuridica: "publica" | "privada" | null;
  endereco: string | null;
  bairro: string;
  bairroId: string | null;
  lat: number;
  lng: number;
  fonte: string;
  pendencia: string | null;
  ofertas: Oferta[];
};

export type Bairro = { id: string; nome: string; lat: number; lng: number };
export type BairrosResponse = { bairros: Bairro[]; precisao: "aproximada" };

export type UnidadeMapa = Omit<Unidade, "pendencia"> & {
  dadosPendentes: boolean;
  comoChegarUrl: string | null;
};
export type CatalogoResponse = { unidades: UnidadeMapa[] };

export type MovimentoRecente = {
  ofertaId: string;
  fonte: "relatos_usuarios";
  agregado: AgregadoFila & { estado: "recente"; categoria: Category };
};

export type CandidatoBusca = {
  unidade: UnidadeMapa;
  distanciaKm: number | null;
  movimentoRecente: MovimentoRecente | null;
};

export type BuscaOfertasResponse = {
  motivo: "ofertas_elegiveis" | "fluxo_alarme" | "bairro_necessario" | "sem_oferta_confirmada";
  limiteDestaques: 2;
  criterioOrdenacao: "movimento_recente" | "proximidade" | "sem_dados_para_ordenar";
  candidatos: CandidatoBusca[];
  confirmacaoTerritorial?: { titulo: string; mensagem: string; url: string };
};
