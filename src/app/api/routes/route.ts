import { z } from "zod";
import { apiError, readJson } from "@/lib/api";
import { lookupDrivingRoutes, routeOrigin } from "@/lib/geo/driving-routes";
import { haversineKm } from "@/lib/geo/haversine";
import { findUnitByOffer } from "@/lib/units/catalog";
import { ofertaId } from "@/lib/units/types";

const routeRequest = z.strictObject({
  origem: routeOrigin,
  ofertas: z.array(ofertaId).min(1).max(2),
});

const noStore = { "Cache-Control": "no-store" };
const MAX_URBAN_DISTANCE_KM = 20;

export async function POST(request: Request) {
  const parsed = routeRequest.safeParse(await readJson(request));
  if (!parsed.success) return apiError(400, "Origem ou ofertas inválidas.");

  const { origem, ofertas } = parsed.data;
  const destinations = [];
  for (const id of new Set(ofertas)) {
    const unit = findUnitByOffer(id);
    if (!unit) return apiError(404, "Oferta desconhecida.");
    if (haversineKm(origem, unit) <= MAX_URBAN_DISTANCE_KM) {
      destinations.push({ ofertaId: id, lat: unit.lat, lng: unit.lng });
    }
  }

  const baseUrl = process.env.OSRM_BASE_URL;
  if (!baseUrl || destinations.length === 0) return new Response(null, { status: 204, headers: noStore });

  try {
    const rotas = await lookupDrivingRoutes(baseUrl, origem, destinations, request.signal);
    return Response.json({ rotas }, { headers: noStore });
  } catch {
    return Response.json({ erro: "Roteador indisponível." }, { status: 503, headers: noStore });
  }
}
