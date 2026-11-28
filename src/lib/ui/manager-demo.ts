/** Números fictícios do movimento de cada unidade. Sempre exibidos com a etiqueta "Simulação". */
export const DEMAND_HOURS = ["6h", "9h", "12h", "15h", "18h", "21h"] as const;

const CURVE = [0.35, 0.8, 0.65, 0.55, 1, 0.7];

function hash(text: string): number {
  let h = 0;
  for (const char of text) h = (h * 31 + char.charCodeAt(0)) >>> 0;
  return h;
}

export interface UnitDemand {
  /** Pessoas orientadas pelo GeoSUS para esta unidade hoje. */
  orientacoes: number;
  porHora: Array<{ hora: string; pessoas: number }>;
  /** Índice do horário de maior movimento em `porHora`. */
  pico: number;
}

/**
 * Movimento simulado de uma unidade, estável para o mesmo id (o id da oferta e o da unidade dão o mesmo resultado).
 * Ex.: unitDemand("upa-oceania:upa").porHora[0].hora -> "6h"
 */
export function unitDemand(unitId: string): UnitDemand {
  const seed = hash(unitId.split(":")[0]);
  const base = 12 + (seed % 30);
  const porHora = DEMAND_HOURS.map((hora, i) => ({
    hora,
    pessoas: Math.round(base * CURVE[i] * (0.8 + ((seed >> (i * 3)) % 5) / 10)),
  }));
  const max = Math.max(...porHora.map((h) => h.pessoas));
  return {
    orientacoes: porHora.reduce((sum, h) => sum + h.pessoas, 0),
    porHora,
    pico: porHora.findIndex((h) => h.pessoas === max),
  };
}

const STAY_BASE_MIN = { usf: 45, upa: 95, hospital: 140 } as const;

/**
 * Tempo médio de permanência simulado (da chegada à saída), em minutos, estável por unidade.
 * No produto, viria de visitas anônimas. Ex.: averageStayMin("upa-oceania:upa", "upa") -> entre 95 e 120.
 */
export function averageStayMin(unitId: string, tipo: keyof typeof STAY_BASE_MIN): number {
  return STAY_BASE_MIN[tipo] + (hash(unitId.split(":")[0]) % 6) * 5;
}
