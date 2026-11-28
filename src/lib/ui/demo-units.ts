import { units } from "@/lib/units/catalog";
import type { TipoUnidade } from "./contracts";

export interface StaffUnit {
  id: string;
  nome: string;
  tipo: TipoUnidade;
}

const TIPOS: readonly string[] = ["upa", "hospital", "usf"];

/** Unidades do catálogo para as telas da unidade e do gestor, UPAs e hospitais primeiro. */
export const DEMO_UNITS: readonly StaffUnit[] = units
  .filter((u) => TIPOS.includes(u.tipo))
  .map((u) => ({ id: u.id, nome: u.nome, tipo: u.tipo as TipoUnidade }))
  .sort((a, b) => TIPOS.indexOf(a.tipo) - TIPOS.indexOf(b.tipo));
