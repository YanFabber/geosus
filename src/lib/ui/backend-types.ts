// Espelho dos tipos de resposta do backend (branch feat/rotas-backend: src/lib/units/types.ts e
// src/lib/queue/types.ts). Quando esse branch entrar na master, trocar por `import type` de lá.
export type HorarioBackend =
  | { "24h": true }
  | { faixas: { dias: number[]; abre: string; fecha: string }[] };

export interface OfertaBackend {
  id: string;
  servico: string;
  perfil: string;
  acesso: string | null;
  atendeSUS: boolean | null;
  bairrosCobertos: string[] | null;
  horario: HorarioBackend | null;
  fonte: string;
  verificadaEm: string | null;
}

export interface UnidadeBackend {
  id: string;
  nome: string;
  tipo: string;
  naturezaJuridica: "publica" | "privada" | null;
  endereco: string | null;
  bairro: string;
  bairroId: string | null;
  lat: number;
  lng: number;
  fonte: string;
  dadosPendentes: boolean;
  comoChegarUrl: string | null;
  ofertas: OfertaBackend[];
}

export type MotivoBusca =
  | "ofertas_elegiveis"
  | "fluxo_alarme"
  | "bairro_necessario"
  | "sem_oferta_confirmada";

export interface BuscaOfertasBackend {
  motivo: MotivoBusca;
  limiteDestaques: number;
  criterioOrdenacao?: "movimento_recente" | "proximidade" | "sem_dados_para_ordenar";
  candidatos: {
    unidade: UnidadeBackend;
    distanciaKm: number | null;
    movimentoRecente?: {
      ofertaId: string;
      fonte: "relatos_usuarios";
      agregado: AgregadoFilaBackend;
    } | null;
  }[];
}

export interface BairroBackend {
  id: string;
  nome: string;
  lat: number;
  lng: number;
}

export type CategoriaFila = "pouca_gente" | "normal" | "muito_cheia";

export interface AgregadoFilaBackend {
  estado: "recente" | "historico" | "indisponivel";
  categoria: CategoriaFila | null;
  amostra: number;
  janela: "ultimos_30_min" | "mesma_faixa_8_semanas";
  atualizadoEm: string;
  simulacao: boolean;
}

export interface ConsultaFilaBackend {
  agregado: AgregadoFilaBackend;
}

export type TempoNaUnidade = "menos_de_30_min" | "30_a_59_min" | "1_a_2_horas" | "2_horas_ou_mais";

export interface RelatoFilaBody {
  ofertaId: string;
  categoria: CategoriaFila;
  statusAtendimento: "atendido";
  /** null = a pessoa pulou a pergunta do tempo (o backend aceita null e é o padrão dele). */
  tempoNaUnidade: TempoNaUnidade | null;
  deviceHash: string;
}
