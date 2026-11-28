import { z } from "zod";

export const routeOrigin = z.strictObject({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

type Point = z.infer<typeof routeOrigin>;

const routeMetric = z.number().nonnegative().nullable();
const routeMatrix = z.object({
  code: z.literal("Ok"),
  distances: z.tuple([z.array(routeMetric)]),
  durations: z.tuple([z.array(routeMetric)]),
});

export const drivingRoutesResponse = z.object({
  rotas: z.array(z.object({
    ofertaId: z.string(),
    distanciaMetros: z.number().nonnegative(),
    duracaoSegundos: z.number().nonnegative(),
  })).max(2),
});

export type DrivingRoute = z.infer<typeof drivingRoutesResponse>["rotas"][number];
type Destination = Point & { ofertaId: string };

export async function lookupDrivingRoutes(
  baseUrl: string,
  origin: Point,
  destinations: Destination[],
  signal: AbortSignal,
): Promise<DrivingRoute[]> {
  const url = new URL(baseUrl);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error("Endereço do roteador inválido.");
  }

  const points = [origin, ...destinations].map(({ lat, lng }) => `${lng.toFixed(4)},${lat.toFixed(4)}`);
  url.pathname = `${url.pathname.replace(/\/+$/, "")}/table/v1/driving/${points.join(";")}`;
  url.search = new URLSearchParams({
    sources: "0",
    destinations: destinations.map((_, index) => index + 1).join(";"),
    annotations: "distance,duration",
    radiuses: points.map(() => "500").join(";"),
  }).toString();

  const response = await fetch(url, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.any([signal, AbortSignal.timeout(2500)]),
  });
  if (!response.ok) throw new Error("Roteador indisponível.");

  const { distances: [meters], durations: [seconds] } = routeMatrix.parse(await response.json());
  if (meters.length !== destinations.length || seconds.length !== destinations.length) {
    throw new Error("Roteador retornou uma matriz incompleta.");
  }
  return destinations.flatMap(({ ofertaId }, index) => {
    const distanciaMetros = meters[index];
    const duracaoSegundos = seconds[index];
    return distanciaMetros === null || duracaoSegundos === null
      ? []
      : [{ ofertaId, distanciaMetros, duracaoSegundos }];
  });
}
