type Position = { lat: number; lng: number };

function inRing({ lat, lng }: Position, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x1, y1] = ring[j];
    const [x2, y2] = ring[i];
    if ((y1 > lat) !== (y2 > lat) && lng < x1 + (x2 - x1) * (lat - y1) / (y2 - y1)) {
      inside = !inside;
    }
  }
  return inside;
}

/** Resolve o bairro no navegador. A malha é do IBGE e nenhum dado de GPS é enviado na busca. */
export async function bairroAt(position: Position): Promise<string | undefined> {
  const { default: geometry } = await import("./bairros-joao-pessoa-ibge.json");
  return geometry.bairros.find(({ poligonos }) => poligonos.some(([outline, ...holes]) =>
    inRing(position, outline) && !holes.some((hole) => inRing(position, hole)),
  ))?.nome;
}
