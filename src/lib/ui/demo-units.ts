import type { Unidade } from "./contracts";
import { collectUnits } from "./map-units";
import { MOCK_UNITS } from "./mocks";

/** Unidades de exemplo usadas nas telas da unidade e do gestor (sem servidor no MVP). */
export const DEMO_UNITS: readonly Unidade[] = collectUnits(Object.values(MOCK_UNITS)).map((u) => u.unidade);
