// Espelho de docs/api.md. Quando src/lib/triage/schema.ts existir, trocar por re-export
// (`export type { ... } from "../triage/schema"`): não manter duas fontes.
import type { TempoNaUnidade } from "./backend-types";

export type Urgencia = "nao_urgente" | "urgente" | "emergencia";
export type Servico = "usf" | "upa" | "hospital" | "pediatria" | "maternidade" | "samu";
export type TipoUnidade = "usf" | "upa" | "hospital";
export type Perfil = "geral" | "trauma" | "pediatria" | "obstetricia";
export type NivelFila = "curta" | "media" | "longa";
export type ServicoFila = "clinica_geral" | "pediatria" | "obstetricia" | "trauma";

export interface Turno {
  pergunta: string;
  resposta: string;
}

export interface TriageRequest {
  relato: string; // 3..1000 chars
  turnos: Turno[]; // 0..3
  idade?: "bebe" | "crianca" | "adulto" | "idoso";
  gestante?: boolean;
}

export type TriageResponse =
  | { tipo: "alarme"; motivo: string; sinal: string }
  | { tipo: "pergunta"; pergunta: string; opcoes?: string[] }
  | {
      tipo: "resultado";
      urgencia: Urgencia;
      servico: Servico;
      justificativa: string;
      demo: boolean;
    };

export interface Unidade {
  id: string;
  nome: string;
  tipo: TipoUnidade;
  perfil: Perfil;
  endereco: string;
  bairro: string;
  lat: number;
  lng: number;
  horario: { "24h": true } | { dias: number[]; abre: string; fecha: string }; // dias 0=dom
  fonte: string;
  verificado: boolean;
}

export interface UnitsResponse {
  unidade: Unidade;
  distanciaKm: number;
  abertaAgora: boolean;
  motivo: string;
  origemMapa?: { lat: number; lng: number };
  fallback?: string;
  comoChegarUrl: string;
  alternativas: Array<Pick<UnitsResponse, "unidade" | "distanciaKm">>;
}

export type QueueStatus =
  | { estado: "recente"; nivel: NivelFila; relatos: number; simulacao: boolean }
  | { estado: "historico"; nivel: NivelFila; simulacao: boolean }
  | { estado: "indisponivel" };

export interface SummaryRequest {
  relato: string;
  turnos: Turno[];
  urgencia: Urgencia;
}

export interface SummaryResponse {
  resumo: string;
  demo: boolean;
}

export type TriageResultado = Extract<TriageResponse, { tipo: "resultado" }>;
export type TriagePergunta = Extract<TriageResponse, { tipo: "pergunta" }>;
export type TriageAlarme = Extract<TriageResponse, { tipo: "alarme" }>;

export type Origem =
  | { tipo: "gps"; lat: number; lng: number; bairro?: string }
  | { tipo: "bairro"; bairro: string };

export type DataSource = "api" | "mock" | "fallback_seguro";

export interface ApiResult<T> {
  value: T;
  source: DataSource;
}

export interface QueueReportRequest {
  unitId: string;
  servico: ServicoFila;
  nivel: NivelFila;
  /** Tempo até ser atendido (2º passo do relato); null quando a pessoa toca em "Pular". */
  tempoNaUnidade: TempoNaUnidade | null;
  deviceId: string;
}

export type QueueReportOutcome = "ok" | "limite" | "erro";

export interface FlowState {
  relato: string;
  turnos: Turno[];
  pergunta: TriagePergunta | null;
  resultado: TriageResultado | null;
  alarme: TriageAlarme | null;
  origem: Origem | null;
  source: DataSource;
  demo: boolean;
}
