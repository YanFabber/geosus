import { z } from "zod";
import { apiError, queryParams } from "@/lib/api";
import { findNeighborhood, unitCard, units } from "@/lib/units/catalog";
import { eligibleOffers } from "@/lib/units/select";
import { bairroId, servicoBusca, type BuscaOfertasResponse } from "@/lib/units/types";

const query = z.strictObject({ servico: servicoBusca, bairroId: bairroId.optional() });

export function GET(request: Request) {
  const parsed = query.safeParse(queryParams(request));
  if (!parsed.success) return apiError(400, "Serviço ou bairro inválido.");
  const { servico, bairroId } = parsed.data;
  const neighborhood = bairroId ? findNeighborhood(bairroId) : undefined;
  if (bairroId && !neighborhood) return apiError(400, "Bairro desconhecido.");

  const candidates = eligibleOffers(units, servico, neighborhood, new Date());
  const motivo = candidates.length
    ? "ofertas_elegiveis"
    : servico === "samu"
      ? "fluxo_alarme"
      : servico === "usf" && !neighborhood
        ? "bairro_necessario"
        : "sem_oferta_confirmada";

  return Response.json({
    motivo,
    limiteDestaques: 2,
    candidatos: candidates.map(({ unit, offers, distance }) => ({
      unidade: { ...unitCard(unit), ofertas: offers },
      distanciaKm: distance === null ? null : Math.round(distance * 10) / 10,
    })),
  } satisfies BuscaOfertasResponse, { headers: { "Cache-Control": "no-store" } });
}
