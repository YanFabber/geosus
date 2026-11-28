import { describe, expect, it } from "vitest";
import { recifeTime } from "../src/lib/geo/recife";
import { findNeighborhood, units } from "../src/lib/units/catalog";
import { eligibleOffers, isOpen } from "../src/lib/units/select";
import type { Horario, Unidade } from "../src/lib/units/types";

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
