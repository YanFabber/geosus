const MAPS_BASE = "https://www.google.com/maps";

/** Rota até o destino no Google Maps. Ex.: directionsUrl(-7.148, -34.842). */
export function directionsUrl(lat: number, lng: number): string {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new RangeError(
      `directionsUrl: lat/lng inválidos (recebido ${lat}, ${lng}; esperado números finitos)`,
    );
  }
  return `${MAPS_BASE}/dir/?api=1&destination=${lat},${lng}`;
}

/** Busca livre no Google Maps. Ex.: searchUrl("UPA João Pessoa"). */
export function searchUrl(query: string): string {
  return `${MAPS_BASE}/search/?api=1&query=${encodeURIComponent(query)}`;
}
