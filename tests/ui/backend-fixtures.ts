import type { BuscaOfertasBackend, OfertaBackend, UnidadeBackend } from "../../src/lib/ui/backend-types";

export function oferta(overrides: Partial<OfertaBackend> = {}): OfertaBackend {
  return {
    id: "upa-bancarios:upa",
    servico: "upa",
    perfil: "geral",
    acesso: "porta_aberta",
    atendeSUS: true,
    bairrosCobertos: null,
    horario: { "24h": true },
    fonte: "CNES",
    verificadaEm: "2026-11-27",
    ...overrides,
  };
}

export function unidade(overrides: Partial<UnidadeBackend> = {}): UnidadeBackend {
  return {
    id: "upa-bancarios",
    nome: "UPA Bancários",
    tipo: "upa",
    naturezaJuridica: "publica",
    endereco: "R. Empresário João Rodrigues Alves, s/n",
    bairro: "Bancários",
    bairroId: "bancarios",
    lat: -7.14829,
    lng: -34.84237,
    fonte: "CNES",
    dadosPendentes: false,
    comoChegarUrl: "https://www.google.com/maps/dir/?api=1&destination=-7.14829,-34.84237",
    ofertas: [oferta()],
    ...overrides,
  };
}

export function busca(
  candidatos: BuscaOfertasBackend["candidatos"],
  motivo: BuscaOfertasBackend["motivo"] = "ofertas_elegiveis",
): BuscaOfertasBackend {
  return { motivo, limiteDestaques: 2, candidatos };
}

export const BAIRROS_JSON = {
  bairros: [
    { id: "bancarios", nome: "Bancários", lat: -7.1483, lng: -34.8424 },
    { id: "jose-americo", nome: "José Américo", lat: -7.1651, lng: -34.848 },
  ],
  precisao: "aproximada",
};

export const FILA_JSON = {
  agregado: {
    estado: "recente" as const,
    categoria: "normal" as const,
    amostra: 4,
    janela: "ultimos_30_min" as const,
    atualizadoEm: "2026-11-28T15:00:00Z",
    simulacao: true,
  },
  relatos: [] as unknown[],
};
