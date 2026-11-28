type Coordinates = { lat: number; lng: number };

export function haversineKm(from: Coordinates, to: Coordinates) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const lat = radians(to.lat - from.lat);
  const lng = radians(to.lng - from.lng);
  const fraction =
    Math.sin(lat / 2) ** 2 +
    Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(lng / 2) ** 2;

  return 2 * 6371 * Math.asin(Math.sqrt(Math.min(1, fraction)));
}
