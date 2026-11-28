import type { AgregadoFila, Category } from "../queue/types";
import type { BuscaOfertasResponse, CandidatoBusca, MovimentoRecente, Oferta } from "./types";

const categoriaOrdem: Record<Category, number> = { pouca_gente: 0, normal: 1, muito_cheia: 2 };

export function bestRecentMovement(
  offers: Pick<Oferta, "id">[],
  movements: ReadonlyMap<string, AgregadoFila>,
): MovimentoRecente | null {
  let best: MovimentoRecente | null = null;

  for (const { id } of offers) {
    const agregado = movements.get(id);
    if (agregado?.estado !== "recente" || agregado.categoria === null) continue;
    if (best && categoriaOrdem[agregado.categoria] >= categoriaOrdem[best.agregado.categoria]) continue;

    best = {
      ofertaId: id,
      fonte: "relatos_usuarios",
      agregado: { ...agregado, estado: "recente", categoria: agregado.categoria },
    };
  }

  return best;
}

function byDistance(a: CandidatoBusca, b: CandidatoBusca) {
  return (a.distanciaKm ?? Infinity) - (b.distanciaKm ?? Infinity)
    || a.unidade.id.localeCompare(b.unidade.id);
}

export function orderCandidates(candidates: CandidatoBusca[]): Pick<BuscaOfertasResponse, "criterioOrdenacao" | "candidatos"> {
  const withMovement = candidates.filter(
    (candidate): candidate is CandidatoBusca & { movimentoRecente: MovimentoRecente } =>
      candidate.movimentoRecente !== null,
  );
  const categories = new Set(withMovement.map(({ movimentoRecente }) => movimentoRecente.agregado.categoria));

  if (categories.size > 1) {
    return {
      criterioOrdenacao: "movimento_recente",
      candidatos: [
        ...withMovement.sort((a, b) =>
          categoriaOrdem[a.movimentoRecente.agregado.categoria] - categoriaOrdem[b.movimentoRecente.agregado.categoria]
          || byDistance(a, b),
        ),
        ...candidates.filter(({ movimentoRecente }) => movimentoRecente === null).sort(byDistance),
      ],
    };
  }

  return {
    criterioOrdenacao: candidates.some(({ distanciaKm }) => distanciaKm !== null)
      ? "proximidade"
      : "sem_dados_para_ordenar",
    candidatos: candidates.toSorted(byDistance),
  };
}
