const MAPS_BASE = "https://www.google.com/maps";

function destinationPoint(lat: number, lng: number): string {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new RangeError(
      `lat/lng inválidos (recebido ${lat}, ${lng}; esperado números finitos)`,
    );
  }
  return `${lat},${lng}`;
}

/** Rota até o destino no Google Maps. */
export function directionsUrl(lat: number, lng: number): string {
  return `${MAPS_BASE}/dir/?api=1&destination=${destinationPoint(lat, lng)}`;
}

/** O app Mapas determina a origem depois que a pessoa abre o link. */
export function appleDirectionsUrl(lat: number, lng: number): string {
  const url = new URL("https://maps.apple.com/directions");
  url.searchParams.set("destination", destinationPoint(lat, lng));
  url.searchParams.set("mode", "driving");
  return url.toString();
}

/** Busca livre no Google Maps. Ex.: searchUrl("UPA João Pessoa"). */
export function searchUrl(query: string): string {
  return `${MAPS_BASE}/search/?api=1&query=${encodeURIComponent(query)}`;
}
