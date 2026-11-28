import { describe, expect, it } from "vitest";
import { recifeTime } from "../src/lib/geo/recife";
import { aggregateRecent } from "../src/lib/queue/rule";
import type { Category } from "../src/lib/queue/types";
import { bestRecentMovement, orderCandidates } from "../src/lib/units/rank";
import { findNeighborhood, unitCard, units } from "../src/lib/units/catalog";
import { eligibleOffers, isOpen } from "../src/lib/units/select";
import type { CandidatoBusca, Horario, Unidade } from "../src/lib/units/types";

describe("busca de ofertas", () => {
  const monday = new Date("2026-11-30T13:30:00Z");
  const bancarios = findNeighborhood("bancarios")!;

  it("ordena as UPAs com oferta SUS verificada pelo centróide do bairro", () => {
    const result = eligibleOffers(units, "upa", bancarios, monday);
    expect(result).toHaveLength(4);
    expect(result[0].unit.bairroId).toBe(bancarios.id);
    expect(result[0].distance).toBeLessThan(0.1);
    expect(eligibleOffers(units, "upa", undefined, monday)[0].distance).toBeNull();
  });

  it("habilita oferta SUS confirmada em hospital privado e exige território quando aplicável", () => {
    const base = units.find((unit) => unit.ofertas.some((offer) => offer.servico === "trauma" && offer.verificadaEm))!;
    const unit: Unidade = {
      ...base,
      naturezaJuridica: "privada",
      ofertas: [{
        ...base.ofertas[0],
        servico: "usf",
        acesso: "territorio",
        bairrosCobertos: [bancarios.id],
      }],
    };
    expect(eligibleOffers([unit], "usf", bancarios, monday)).toHaveLength(1);
    expect(eligibleOffers([unit], "usf", undefined, monday)).toEqual([]);
    expect(eligibleOffers([unit], "usf", findNeighborhood("mangabeira"), monday)).toEqual([]);
    expect(eligibleOffers([unit], "samu", bancarios, monday)).toEqual([]);
  });

  it("fecha durante intervalos e trata faixas que viram a meia-noite em Recife", () => {
    const schedule: Horario = {
      faixas: [
        { dias: [1], abre: "07:00", fecha: "11:00" },
        { dias: [1], abre: "12:00", fecha: "16:00" },
        { dias: [1], abre: "22:00", fecha: "02:00" },
      ],
    };
    expect(isOpen(schedule, recifeTime(monday))).toBe(true);
    expect(isOpen(schedule, recifeTime(new Date("2026-11-30T14:00:00Z")))).toBe(false);
    expect(isOpen(schedule, recifeTime(new Date("2026-12-01T04:59:00Z")))).toBe(true);
    expect(isOpen(schedule, recifeTime(new Date("2026-12-01T05:00:00Z")))).toBe(false);
  });
});

describe("ordenação por movimento", () => {
  const now = new Date("2026-11-28T14:30:00Z");

  function candidate(index: number, distanciaKm: number | null, categoria?: Category): CandidatoBusca {
    const unidade = unitCard(units[index]);
    const offers = unidade.ofertas;
    const movements = new Map(categoria ? offers.map(({ id }) => [
      id,
      aggregateRecent(Array.from({ length: 4 }, () => ({ categoria })), now, true),
    ] as const) : []);
    return { unidade, distanciaKm, movimentoRecente: bestRecentMovement(offers, movements) };
  }

  it("põe a oferta menos movimentada antes da mais próxima e mantém dados faltantes disponíveis", () => {
    const near = candidate(0, 1, "muito_cheia");
    const far = candidate(1, 4, "normal");
    const unknown = candidate(2, 0.5);
    expect(orderCandidates([near, unknown, far])).toEqual({
      criterioOrdenacao: "movimento_recente",
      candidatos: [far, near, unknown],
    });
  });

  it("usa distância com categorias iguais ou só uma oferta com amostra suficiente", () => {
    const near = candidate(0, 1);
    const far = candidate(1, 4, "pouca_gente");
    expect(orderCandidates([far, near])).toEqual({
      criterioOrdenacao: "proximidade",
      candidatos: [near, far],
    });
    const same = candidate(2, 2, "pouca_gente");
    expect(orderCandidates([far, same]).candidatos).toEqual([same, far]);
  });

  it("considera apenas o movimento recente da própria oferta", () => {
    const report = aggregateRecent(Array.from({ length: 4 }, () => ({ categoria: "normal" })), now, true);
    const current = units[0].ofertas[0];
    const other = units[1].ofertas[0];
    expect(bestRecentMovement([current], new Map([[other.id, report]]))).toBeNull();
    expect(bestRecentMovement([current], new Map([[current.id, { ...report, estado: "historico" }]]))).toBeNull();
    expect(bestRecentMovement([current], new Map([[current.id, report]]))).toMatchObject({
      ofertaId: current.id,
      fonte: "relatos_usuarios",
      agregado: { estado: "recente", categoria: "normal", simulacao: true },
    });
  });
});
