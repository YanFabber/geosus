import { z } from "zod";
import { apiError, queryParams } from "@/lib/api";
import { findNeighborhood, unitCard, units } from "@/lib/units/catalog";
import { bairroId, tipoUnidade, type CatalogoResponse } from "@/lib/units/types";

const query = z.strictObject({
  tipo: tipoUnidade.optional(),
  bairroId: bairroId.optional(),
});

export function GET(request: Request) {
  const parsed = query.safeParse(queryParams(request));
  if (!parsed.success) return apiError(400, "Filtros inválidos.");
  const { tipo, bairroId } = parsed.data;
  if (bairroId && !findNeighborhood(bairroId)) return apiError(400, "Bairro desconhecido.");

  const matching = units.filter((unit) =>
    (!tipo || unit.tipo === tipo) && (!bairroId || unit.bairroId === bairroId),
  );
  return Response.json({ unidades: matching.map(unitCard) } satisfies CatalogoResponse);
}
