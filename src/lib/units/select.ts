import { haversineKm } from "../geo/haversine";
import { recifeTime } from "../geo/recife";
import type { Horario, ServicoBusca, Unidade } from "./types";

function asMinutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function isOpen(schedule: Horario | null, local: ReturnType<typeof recifeTime>) {
  if (!schedule) return false;
  if ("24h" in schedule) return schedule["24h"];

  const yesterday = (local.day + 6) % 7;
  return schedule.faixas.some(({ dias, abre, fecha }) => {
    const opens = asMinutes(abre);
    const closes = asMinutes(fecha);
    if (opens <= closes) {
      return dias.includes(local.day) && local.minutes >= opens && local.minutes < closes;
    }
    return (dias.includes(local.day) && local.minutes >= opens)
      || (dias.includes(yesterday) && local.minutes < closes);
  });
}

type Neighborhood = { id: string; lat: number; lng: number };

export function eligibleOffers(
  units: Unidade[],
  service: ServicoBusca,
  neighborhood: Neighborhood | undefined,
  now: Date,
) {
  const local = recifeTime(now);
  const candidates = units.flatMap((unit) => {
    if (!unit.endereco) return [];
    const offers = unit.ofertas.filter((offer) => {
      const eligibleAccess = offer.acesso === "porta_aberta"
        || (offer.acesso === "territorio" && offer.bairrosCobertos?.includes(neighborhood?.id ?? ""));
      return offer.servico === service
        && offer.verificadaEm !== null
        && offer.atendeSUS === true
        && eligibleAccess
        && isOpen(offer.horario, local);
    });
    if (offers.length === 0) return [];
    return [{
      unit,
      offers,
      distance: neighborhood ? haversineKm(neighborhood, unit) : null,
    }];
  });
  return candidates.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0) || a.unit.id.localeCompare(b.unit.id));
}
