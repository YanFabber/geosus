// PROVISÓRIO: espelho mínimo de docs/api.md até a Frente 1 publicar src/lib/ui/contracts.ts.
// Depois do merge da master, trocar os imports por "./contracts" e apagar este arquivo.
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

export interface Unidade {
  id: string;
  nome: string;
  tipo: TipoUnidade;
  perfil: Perfil;
  endereco: string;
  bairro: string;
  lat: number;
  lng: number;
  horario: { "24h": true } | { dias: number[]; abre: string; fecha: string };
  fonte: string;
  verificado: boolean;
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
