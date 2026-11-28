import { describe, expect, it } from "vitest";
import {
  CALL_192_SIGNS,
  formatDistance,
  formatDrivingEstimate,
  formatHour,
  goToUpaSigns,
  isOpenNow,
  LIST_CHECKED_AT,
  openingLine,
  recifeClock,
  resultTitle,
  searchAnnouncement,
  shortUnitName,
  sourceLine,
  unitKindLine,
} from "../../src/lib/ui/result-copy";
import type { Unidade } from "../../src/lib/ui/contracts";

const UPA: Unidade = {
  id: "upa-bancarios",
  nome: "UPA Bancários",
  tipo: "upa",
  perfil: "geral",
  endereco: "Rua X, 1",
  bairro: "Bancários",
  lat: -7.14829,
  lng: -34.84237,
  horario: { "24h": true },
  fonte: "OpenStreetMap",
  verificado: true,
};

const USF: Unidade = {
  ...UPA,
  id: "usf-colibris",
  nome: "USF Colibris I",
  tipo: "usf",
  horario: { dias: [1, 2, 3, 4, 5], abre: "07:00", fecha: "17:00" },
};

// 2026-11-28 é sábado; 15:00Z = 12:00 em Recife (UTC-3).
const SATURDAY_NOON = new Date("2026-11-28T15:00:00Z");
const WEDNESDAY_NOON = new Date("2026-12-02T15:00:00Z");
const WEDNESDAY_5AM = new Date("2026-12-02T08:00:00Z");
const FRIDAY_EVENING = new Date("2026-12-04T22:00:00Z");

describe("resultTitle", () => {
  it("devolve o título do plano para cada serviço", () => {
    expect(resultTitle("usf").titulo).toBe("Procure um posto de saúde (USF)");
    expect(resultTitle("upa").titulo).toBe("Vá a uma UPA hoje");
    expect(resultTitle("pediatria").titulo).toBe("Leve a criança para atendimento hoje");
  });

  it("não deixa o título do SAMU vazio", () => {
    expect(resultTitle("samu").titulo).toBe("Ligue 192 agora");
  });
});

describe("sinais de alerta", () => {
  it("tem 5 sinais de 192", () => {
    expect(CALL_192_SIGNS).toHaveLength(5);
  });

  it("lista 'Vá à UPA' só para USF", () => {
    expect(goToUpaSigns("usf")).toHaveLength(4);
    expect(goToUpaSigns("upa")).toEqual([]);
  });
});

describe("formatters", () => {
  it("formata distância com vírgula", () => {
    expect(formatDistance(2.1)).toBe("2,1 km");
    expect(formatDistance(10)).toBe("10,0 km");
    expect(formatDistance(Number.NaN)).toBe("Distância não calculada");
  });

  it("estima o deslocamento urbano em faixas, sem falsa precisão", () => {
    expect(formatDrivingEstimate(0.6)).toBe("Até 5 min de carro");
    expect(formatDrivingEstimate(4.8)).toBe("10–20 min de carro");
    expect(formatDrivingEstimate(5.8)).toBe("10–25 min de carro");
    expect(formatDrivingEstimate(Number.NaN)).toBeNull();
    expect(formatDrivingEstimate(21)).toBeNull();
  });

  it("formata hora", () => {
    expect(formatHour("17:00")).toBe("17h");
    expect(formatHour("07:30")).toBe("7h30");
    expect(formatHour("sem formato")).toBe("sem formato");
  });

  it("monta a linha de fonte com a data da lista", () => {
    expect(sourceLine("OpenStreetMap")).toBe(
      `Fonte: OpenStreetMap · lista conferida em ${LIST_CHECKED_AT}`,
    );
    expect(sourceLine("  ")).toBe(`Fonte: lista conferida em ${LIST_CHECKED_AT}`);
  });
});

describe("recifeClock", () => {
  it("usa o fuso de Recife, não o do servidor", () => {
    expect(recifeClock(SATURDAY_NOON)).toEqual({ day: 6, minutes: 12 * 60 });
    expect(recifeClock(new Date("2026-11-29T01:30:00Z"))).toEqual({ day: 6, minutes: 22 * 60 + 30 });
  });
});

describe("openingLine", () => {
  it("UPA 24h", () => {
    expect(openingLine(UPA, true, SATURDAY_NOON)).toBe("Aberta 24h");
  });

  it("USF aberta mostra até que horas", () => {
    expect(openingLine(USF, true, WEDNESDAY_NOON)).toBe("Aberto até 17h");
  });

  it("sem horário conhecido, não inventa hora de fechar", () => {
    const unknown: Unidade = { ...USF, horario: { dias: [], abre: "", fecha: "" } };
    expect(openingLine(unknown, true, WEDNESDAY_NOON)).toBe("Aberto agora");
  });

  it("USF fechada no sábado abre na segunda", () => {
    expect(openingLine(USF, false, SATURDAY_NOON)).toBe("Fechado agora · abre seg. às 7h");
  });

  it("USF fechada de manhã cedo abre hoje", () => {
    expect(openingLine(USF, false, WEDNESDAY_5AM)).toBe("Fechado agora · abre hoje às 7h");
  });

  it("USF fechada na sexta à noite abre na segunda (não amanhã)", () => {
    expect(openingLine(USF, false, FRIDAY_EVENING)).toBe("Fechado agora · abre seg. às 7h");
  });

  it("USF fechada na terça à noite abre amanhã", () => {
    const tuesdayNight = new Date("2026-12-02T01:00:00Z"); // terça 22h em Recife
    expect(openingLine(USF, false, tuesdayNight)).toBe("Fechado agora · abre amanhã às 7h");
  });
});

describe("isOpenNow", () => {
  it("24h está sempre aberta", () => {
    expect(isOpenNow(UPA, SATURDAY_NOON)).toBe(true);
  });

  it("USF aberta em dia útil dentro do horário", () => {
    expect(isOpenNow(USF, WEDNESDAY_NOON)).toBe(true);
  });

  it("USF fechada antes de abrir, no fim de semana e na hora de fechar", () => {
    expect(isOpenNow(USF, WEDNESDAY_5AM)).toBe(false);
    expect(isOpenNow(USF, SATURDAY_NOON)).toBe(false);
    expect(isOpenNow(USF, new Date("2026-12-02T20:00:00Z"))).toBe(false); // 17:00 em Recife
  });
});

describe("unitKindLine", () => {
  it("junta tipo e horário", () => {
    expect(unitKindLine(UPA, true, SATURDAY_NOON)).toBe("UPA · Aberta 24h");
    expect(unitKindLine(USF, true, WEDNESDAY_NOON)).toBe("Posto de saúde · Aberto até 17h");
  });
});

describe("shortUnitName", () => {
  it("tira o complemento entre parênteses", () => {
    expect(shortUnitName("UPA Bancários (Dr. Luiz Lindbergh Farias)")).toBe("UPA Bancários");
    expect(shortUnitName("USF Colibris I")).toBe("USF Colibris I");
    expect(shortUnitName("(só parênteses)")).toBe("(só parênteses)");
  });
});

describe("searchAnnouncement", () => {
  it("anuncia quantidade, singular e estados sem lista", () => {
    expect(searchAnnouncement("ok", 2)).toBe("Encontramos 2 opções de atendimento.");
    expect(searchAnnouncement("ok", 1)).toBe("Encontramos 1 opção de atendimento.");
    expect(searchAnnouncement("none", 0)).toContain("Não achamos");
    expect(searchAnnouncement("loading", 0)).toBe("");
  });
});
