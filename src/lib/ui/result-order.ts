export type UnitsStatus = "loading" | "ok" | "none" | "needBairro" | "alarm" | "error";

/**
 * Sem unidade para mostrar (nenhuma confirmada ou erro ao carregar), a ação que resta à pessoa
 * ("Procurar UPA no Google Maps", "Tentar de novo") vem antes do bloco "Ligue 192 se tiver".
 * Nos outros estados vale a ordem de docs/ux-plan.md: título, sinais de alarme, unidades.
 * Ex.: unitsStateComesBeforeWarnings("error") -> true; unitsStateComesBeforeWarnings("ok") -> false
 */
export function unitsStateComesBeforeWarnings(status: UnitsStatus): boolean {
  return status === "none" || status === "error";
}
