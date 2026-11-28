import { describe, expect, it } from "vitest";
import {
  ARRIVAL_WITHIN_KM,
  DEPARTURE_FROM_KM,
  EMPTY_PRESENCE,
  type PresenceRecord,
  presenceStep,
  readPresence,
  stayDurationLabel,
  stayReport,
  writePresence,
} from "../../src/lib/ui/presenca-checkin";

const T0 = 1_800_000_000_000;
const MIN = 60_000;
const UPA = { id: "upa-x:upa", nome: "UPA X" };

function memoryStore() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}

const consented: PresenceRecord = { ...EMPTY_PRESENCE, consent: true };
const visiting: PresenceRecord = { ...consented, open: { unitId: UPA.id, unitName: UPA.nome, chegada: T0 } };

describe("presenceStep", () => {
  it("sem consentimento nunca abre visita, mesmo dentro da unidade", () => {
    expect(presenceStep(EMPTY_PRESENCE, UPA, 0, T0)).toEqual({ record: EMPTY_PRESENCE, event: null });
  });

  it("chegar ao raio da unidade abre a visita com a hora da chegada", () => {
    const { record, event } = presenceStep(consented, UPA, ARRIVAL_WITHIN_KM, T0);
    expect(record.open).toEqual({ unitId: UPA.id, unitName: UPA.nome, chegada: T0 });
    expect(event).toEqual({ tipo: "chegou" });
  });

  it("longe da unidade não acontece nada", () => {
    expect(presenceStep(consented, UPA, 2.1, T0)).toEqual({ record: consented, event: null });
  });

  it("entre o raio de chegada e o de saída a visita continua (GPS impreciso não fecha a visita)", () => {
    expect(presenceStep(visiting, UPA, 0.2, T0 + 30 * MIN)).toEqual({ record: visiting, event: null });
  });

  it("sair do raio fecha a visita, guarda a permanência e devolve chegada e saída", () => {
    const { record, event } = presenceStep(visiting, UPA, DEPARTURE_FROM_KM, T0 + 80 * MIN);
    expect(record.open).toBeNull();
    expect(record.last).toEqual({ unitName: UPA.nome, minutes: 80 });
    expect(event).toEqual({ tipo: "saiu", unitId: UPA.id, stay: { chegada: T0, saida: T0 + 80 * MIN } });
  });

  it("visita curta demais para ser atendimento é descartada sem registro", () => {
    const { record, event } = presenceStep(visiting, UPA, 1, T0 + 2 * MIN);
    expect(record).toMatchObject({ open: null, last: null });
    expect(event).toBeNull();
  });

  it("visita aberta em outra unidade não é fechada pela distância desta", () => {
    const other = { id: "usf-y:usf", nome: "USF Y" };
    expect(presenceStep(visiting, other, 5, T0 + 10 * MIN)).toEqual({ record: visiting, event: null });
  });
});

describe("stayReport", () => {
  const stay = (minutes: number) => ({ chegada: T0, saida: T0 + minutes * MIN });

  it("vira nível de movimento e faixa de tempo do relato", () => {
    expect(stayReport(stay(20))).toEqual({ nivel: "curta", tempoNaUnidade: "menos_de_30_min" });
    expect(stayReport(stay(50))).toEqual({ nivel: "media", tempoNaUnidade: "30_a_59_min" });
    expect(stayReport(stay(110))).toEqual({ nivel: "media", tempoNaUnidade: "1_a_2_horas" });
    expect(stayReport(stay(121))).toEqual({ nivel: "longa", tempoNaUnidade: "2_horas_ou_mais" });
  });

  it("permanência inválida não vira relato", () => {
    expect(stayReport(stay(3))).toBeNull();
    expect(stayReport(stay(13 * 60))).toBeNull();
  });
});

describe("armazenamento", () => {
  it("guarda e lê o registro; sem nada salvo, começa sem consentimento", () => {
    const store = memoryStore();
    expect(readPresence(store)).toEqual(EMPTY_PRESENCE);
    writePresence(store, visiting);
    expect(readPresence(store)).toEqual(visiting);
  });

  it("conteúdo corrompido ou fora do formato volta ao começo, sem consentimento", () => {
    const store = memoryStore();
    store.setItem("geosus.presenca.v1", "{nao-json");
    expect(readPresence(store)).toEqual(EMPTY_PRESENCE);
    store.setItem("geosus.presenca.v1", JSON.stringify({ consent: "sim", open: { unitId: 1 } }));
    expect(readPresence(store)).toEqual(EMPTY_PRESENCE);
    expect(readPresence(null)).toEqual(EMPTY_PRESENCE);
  });
});

describe("stayDurationLabel", () => {
  it("formata a permanência", () => {
    expect([stayDurationLabel(50), stayDurationLabel(60), stayDurationLabel(80)]).toEqual(["50 min", "1 h", "1 h 20 min"]);
  });
});
