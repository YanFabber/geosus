import { z } from "zod";
import { apiError, queryParams } from "@/lib/api";
import { readRecentMovements } from "@/lib/queue/store";
import { findNeighborhood, unitCard, units } from "@/lib/units/catalog";
import { bestRecentMovement, orderCandidates } from "@/lib/units/rank";
import { eligibleOffers } from "@/lib/units/select";
import { bairroId, servicoBusca, type BuscaOfertasResponse } from "@/lib/units/types";

const query = z.strictObject({ servico: servicoBusca, bairroId: bairroId.optional() });

const confirmacaoTerritorial = {
  titulo: "Como confirmar sua USF de referência",
  mensagem: "A equipe de Saúde da Família pode confirmar a unidade de referência pelo seu endereço de residência.",
  url: "https://www.joaopessoa.pb.gov.br/noticias/saude-orienta-como-a-populacao-pode-ter-acesso-aos-atendimentos-na-nova-usf-de-seu-bairro/",
};

export async function GET(request: Request) {
  const parsed = query.safeParse(queryParams(request));
  if (!parsed.success) return apiError(400, "Serviço ou bairro inválido.");
  const { servico, bairroId } = parsed.data;
  const neighborhood = bairroId ? findNeighborhood(bairroId) : undefined;
  if (bairroId && !neighborhood) return apiError(400, "Bairro desconhecido.");

  const now = new Date();
  const candidates = eligibleOffers(units, servico, neighborhood, now);
  const motivo = candidates.length
    ? "ofertas_elegiveis"
    : servico === "samu"
      ? "fluxo_alarme"
      : servico === "usf" && !neighborhood
        ? "bairro_necessario"
        : "sem_oferta_confirmada";

  const offerIds = candidates.flatMap(({ offers }) => offers.map(({ id }) => id));
  const movements = await readRecentMovements(offerIds, now).catch(() => new Map());
  const order = orderCandidates(candidates.map(({ unit, offers, distance }) => ({
    unidade: { ...unitCard(unit), ofertas: offers },
    distanciaKm: distance,
    movimentoRecente: bestRecentMovement(offers, movements),
  })));

  return Response.json({
    motivo,
    limiteDestaques: 2,
    confirmacaoTerritorial: servico === "usf" && motivo === "sem_oferta_confirmada"
      ? confirmacaoTerritorial
      : undefined,
    criterioOrdenacao: order.criterioOrdenacao,
    candidatos: order.candidatos.map((candidate) => ({
      ...candidate,
      distanciaKm: candidate.distanciaKm === null ? null : Math.round(candidate.distanciaKm * 10) / 10,
    })),
  } satisfies BuscaOfertasResponse, { headers: { "Cache-Control": "no-store" } });
}
