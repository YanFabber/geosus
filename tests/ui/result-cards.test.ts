import { describe, expect, it } from "vitest";
import type { Unidade, UnitsResponse } from "../../src/lib/ui/contracts";
import { buildCards } from "../../src/lib/ui/result-cards";

function unit(id: string, horario: Unidade["horario"]): Unidade {
  return {
    id,
    nome: id,
    tipo: "usf",
    perfil: "geral",
    endereco: "Rua A",
    bairro: "Centro",
    lat: -7.1,
    lng: -34.8,
    horario,
    fonte: "OpenStreetMap",
    verificado: true,
  };
}

const WEDNESDAY_NOON = new Date("2026-12-02T15:00:00Z");
const OPEN_WEEKDAYS = { dias: [1, 2, 3, 4, 5], abre: "07:00", fecha: "17:00" };

function response(alternativas: UnitsResponse["alternativas"]): UnitsResponse {
  return {
    unidade: unit("principal", { "24h": true }),
    distanciaKm: 2.1,
    abertaAgora: true,
    motivo: "mais próxima",
    comoChegarUrl: "https://www.google.com/maps/dir/?api=1&destination=1,2",
    alternativas,
  };
}

describe("buildCards", () => {
  it("só a principal quando não há alternativas", () => {
    const cards = buildCards(response([]), WEDNESDAY_NOON);
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ index: 1, motivo: "mais próxima", abertaAgora: true });
  });

  it("segunda opção usa o horário para saber se está aberta e monta a rota", () => {
    const alt = { unidade: unit("alt", OPEN_WEEKDAYS), distanciaKm: 4.9 };
    const [, second] = buildCards(response([alt]), WEDNESDAY_NOON);
    expect(second).toMatchObject({ index: 2, abertaAgora: true, distanciaKm: 4.9 });
    expect(second.comoChegarUrl).toBe("https://www.google.com/maps/dir/?api=1&destination=-7.1,-34.8");
    expect(second.motivo).toBeUndefined();
  });

  it("alternativa fechada fica marcada como fechada", () => {
    const alt = { unidade: unit("alt", OPEN_WEEKDAYS), distanciaKm: 4.9 };
    const saturday = new Date("2026-11-28T15:00:00Z");
    expect(buildCards(response([alt]), saturday)[1].abertaAgora).toBe(false);
  });

  it("nunca passa de 2 cartões", () => {
    const alt = { unidade: unit("a", { "24h": true }), distanciaKm: 5 };
    expect(buildCards(response([alt, alt, alt]), WEDNESDAY_NOON)).toHaveLength(2);
  });
});
