/** Números fictícios do painel do gestor. Sempre exibidos com a etiqueta "Simulação". */
export const DEMAND_BY_HOUR: ReadonlyArray<{ hora: string; buscas: number }> = [
  { hora: "6h", buscas: 12 },
  { hora: "9h", buscas: 41 },
  { hora: "12h", buscas: 33 },
  { hora: "15h", buscas: 28 },
  { hora: "18h", buscas: 52 },
  { hora: "21h", buscas: 37 },
  { hora: "0h", buscas: 14 },
];

export const DEMAND_BY_BAIRRO: ReadonlyArray<{ bairro: string; buscas: number }> = [
  { bairro: "Mangabeira", buscas: 58 },
  { bairro: "Valentina Figueiredo", buscas: 44 },
  { bairro: "Bancários", buscas: 39 },
  { bairro: "Cruz das Armas", buscas: 31 },
  { bairro: "Cristo Redentor", buscas: 22 },
];

export const ROUTING_TODAY = { orientacoes: 217, paraPosto: 126, paraUpa: 74, para192: 17 };

/** Ex.: share(126, 217) -> 58 */
export function share(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}
