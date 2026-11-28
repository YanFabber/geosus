import { describe, expect, it } from "vitest";
import {
  IdempotencyKeys,
  buildQueueReportBody,
  collapseHorario,
  haversineKm,
  outcomeFromStatus,
  parseBairros,
  parseBusca,
  parseFila,
  reportAttemptKey,
  resolveBairro,
  slugify,
  toQueueStatus,
  toUiUnit,
  toUnitsLookup,
  toUpaFallbackLookup,
  type LookupContext,
} from "../../src/lib/ui/backend-adapter";
import { BAIRROS_JSON, FILA_JSON, busca, oferta, unidade } from "./backend-fixtures";

const WEDNESDAY_NOON = new Date("2026-12-02T15:00:00Z"); // quarta 12h em Recife
const GPS_CTX: LookupContext = {
  servico: "upa",
  from: { lat: -7.12, lng: -34.86 },
  approximate: false,
  agora: WEDNESDAY_NOON,
};

describe("bairro", () => {
  it("slugify tira acento e espaços", () => {
    expect(slugify("Bancários")).toBe("bancarios");
    expect(slugify("José  Américo")).toBe("jose-americo");
  });

  it("resolveBairro usa o catálogo e cai no slug sem ele", () => {
    const list = parseBairros(BAIRROS_JSON);
    expect(resolveBairro("José Américo", list)).toEqual({
      id: "jose-americo",
      coords: { lat: -7.1651, lng: -34.848 },
    });
    expect(resolveBairro("Cristo Redentor", list)).toEqual({ id: "cristo-redentor", coords: null });
    expect(resolveBairro("Bancários", null)).toEqual({ id: "bancarios", coords: null });
  });

  it("parseBairros recusa formato inesperado", () => {
    expect(parseBairros({ bairros: [{ id: 1 }] })).toBeNull();
    expect(parseBairros(null)).toBeNull();
  });
});

describe("haversineKm", () => {
  it("dá 0 para o mesmo ponto e ~2 km entre pontos próximos", () => {
    const a = { lat: -7.12, lng: -34.86 };
    expect(haversineKm(a, a)).toBe(0);
    expect(haversineKm(a, { lat: -7.14, lng: -34.86 })).toBeCloseTo(2.2, 1);
  });
});

describe("collapseHorario", () => {
  const faixas = {
    faixas: [
      { dias: [1, 2, 3, 4, 5], abre: "07:00", fecha: "11:00" },
      { dias: [1, 2, 3, 4, 5], abre: "13:00", fecha: "17:00" },
    ],
  };

  it("24h continua 24h", () => {
    expect(collapseHorario({ "24h": true }, WEDNESDAY_NOON)).toEqual({ "24h": true });
  });

  it("escolhe a faixa que está valendo agora", () => {
    const tenAm = new Date("2026-12-02T13:00:00Z");
    expect(collapseHorario(faixas, tenAm)).toEqual(faixas.faixas[0]);
  });

  it("no intervalo, escolhe a que abre primeiro", () => {
    expect(collapseHorario(faixas, WEDNESDAY_NOON)).toEqual(faixas.faixas[1]);
  });

  it("horário desconhecido vira faixa vazia", () => {
    expect(collapseHorario(null, WEDNESDAY_NOON)).toEqual({ dias: [], abre: "", fecha: "" });
  });
});

describe("toUiUnit", () => {
  it("usa o id da oferta, escolhe a oferta do serviço e marca fonte pública", () => {
    const raw = unidade({
      ofertas: [oferta({ id: "x:trauma", servico: "trauma", perfil: "trauma" }), oferta({ id: "x:upa" })],
    });
    const ui = toUiUnit(raw, "upa", WEDNESDAY_NOON);
    expect(ui).toMatchObject({ id: "x:upa", tipo: "upa", perfil: "geral", verificado: true, fonte: "CNES" });
  });

  it("endereço ausente e dados pendentes viram aviso, não string vazia", () => {
    const ui = toUiUnit(unidade({ endereco: null, dadosPendentes: true }), "upa", WEDNESDAY_NOON);
    expect(ui?.endereco).toBe("Endereço não informado");
    expect(ui?.verificado).toBe(false);
  });

  it("recusa tipo sem equivalente na UI (caps) e unidade sem oferta", () => {
    expect(toUiUnit(unidade({ tipo: "caps" }), "upa", WEDNESDAY_NOON)).toBeNull();
    expect(toUiUnit(unidade({ ofertas: [] }), "upa", WEDNESDAY_NOON)).toBeNull();
  });
});

describe("toUnitsLookup", () => {
  const near = unidade({ id: "perto", ofertas: [oferta({ id: "perto:upa" })], lat: -7.121, lng: -34.86 });
  const far = unidade({ id: "longe", ofertas: [oferta({ id: "longe:upa" })], lat: -7.2, lng: -34.86 });

  it("com GPS calcula a distância no cliente e ordena do mais perto ao mais longe", () => {
    const result = toUnitsLookup(
      busca([
        { unidade: far, distanciaKm: null },
        { unidade: near, distanciaKm: null },
      ]),
      GPS_CTX,
    );
    expect(result.kind).toBe("ok");
    if (result.kind !== "ok") return;
    expect(result.units.unidade.id).toBe("perto:upa");
    expect(result.units.distanciaKm).toBeCloseTo(0.1, 1);
    expect(result.units.alternativas.map((a) => a.unidade.id)).toEqual(["longe:upa"]);
    expect(result.units.abertaAgora).toBe(true);
  });

  it("mantém a unidade menos movimentada em primeiro sem esconder o quanto fica mais longe", () => {
    const result = toUnitsLookup({
      ...busca([
        {
          unidade: far,
          distanciaKm: null,
          movimentoRecente: { ofertaId: far.ofertas[0].id, fonte: "relatos_usuarios", agregado: FILA_JSON.agregado },
        },
        {
          unidade: near,
          distanciaKm: null,
          movimentoRecente: {
            ofertaId: near.ofertas[0].id,
            fonte: "relatos_usuarios",
            agregado: { ...FILA_JSON.agregado, categoria: "muito_cheia" },
          },
        },
      ]),
      criterioOrdenacao: "movimento_recente",
    }, GPS_CTX);

    if (result.kind !== "ok") throw new Error("esperava ok");
    expect(result.units.unidade.id).toBe("longe:upa");
    expect(result.units.distanciaKm).toBeGreaterThan(result.units.alternativas[0].distanciaKm);
    expect(result.units.motivo).toBe("Menor movimento nos relatos recentes da simulação.");
  });

  it("mantém a referência aproximada do bairro para exibir no mapa", () => {
    const result = toUnitsLookup(busca([{ unidade: near, distanciaKm: 2.3 }]), { ...GPS_CTX, approximate: true });

    if (result.kind !== "ok") throw new Error("esperava ok");
    expect(result.units.origemMapa).toEqual(GPS_CTX.from);
  });

  it("com bairro mantém a distância do servidor e avisa que é aproximada", () => {
    const result = toUnitsLookup(busca([{ unidade: near, distanciaKm: 2.3 }]), { ...GPS_CTX, from: null, approximate: true });
    if (result.kind !== "ok") throw new Error("esperava ok");
    expect(result.units.distanciaKm).toBe(2.3);
    expect(result.units.motivo).toContain("aproximada");
  });

  it("sem distância e sem origem conhecida devolve NaN em vez de inventar", () => {
    const result = toUnitsLookup(busca([{ unidade: near, distanciaKm: null }]), { ...GPS_CTX, from: null });
    if (result.kind !== "ok") throw new Error("esperava ok");
    expect(Number.isNaN(result.units.distanciaKm)).toBe(true);
  });

  it("monta a rota do Google Maps quando o backend não manda", () => {
    const result = toUnitsLookup(busca([{ unidade: unidade({ comoChegarUrl: null }), distanciaKm: 1 }]), GPS_CTX);
    if (result.kind !== "ok") throw new Error("esperava ok");
    expect(result.units.comoChegarUrl).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=-7.14829,-34.84237",
    );
  });

  it("traduz os motivos sem candidato", () => {
    expect(toUnitsLookup(busca([], "bairro_necessario"), GPS_CTX)).toEqual({ kind: "need_bairro" });
    expect(toUnitsLookup(busca([], "fluxo_alarme"), GPS_CTX)).toEqual({ kind: "alarme" });
    expect(toUnitsLookup(busca([], "sem_oferta_confirmada"), GPS_CTX)).toEqual({ kind: "none" });
  });
});

describe("toUpaFallbackLookup", () => {
  it("só aceita UPA 24h e explica por que está aí", () => {
    const night = unidade({ id: "n", ofertas: [oferta({ id: "n:upa" })] });
    const day = unidade({
      id: "d",
      ofertas: [oferta({ id: "d:upa", horario: { faixas: [{ dias: [1, 2, 3], abre: "07:00", fecha: "19:00" }] } })],
    });
    const result = toUpaFallbackLookup(
      busca([
        { unidade: day, distanciaKm: 1 },
        { unidade: night, distanciaKm: 3 },
      ]),
      { ...GPS_CTX, servico: "usf" },
    );
    if (result.kind !== "ok") throw new Error("esperava ok");
    expect(result.units.unidade.id).toBe("n:upa");
    expect(result.units.alternativas).toEqual([]);
    expect(result.units.fallback).toContain("UPA aberta 24 horas");
  });

  it("sem UPA 24h devolve none", () => {
    const day = unidade({
      ofertas: [oferta({ horario: { faixas: [{ dias: [1], abre: "07:00", fecha: "19:00" }] } })],
    });
    expect(toUpaFallbackLookup(busca([{ unidade: day, distanciaKm: 1 }]), GPS_CTX)).toEqual({ kind: "none" });
  });
});

describe("parseBusca", () => {
  it("aceita o formato do backend e recusa o resto", () => {
    expect(parseBusca(busca([{ unidade: unidade(), distanciaKm: null }]))).not.toBeNull();
    expect(parseBusca({ motivo: "outro", candidatos: [] })).toBeNull();
    expect(parseBusca({ motivo: "ofertas_elegiveis", candidatos: [{ unidade: {} }] })).toBeNull();
    expect(parseBusca(null)).toBeNull();
  });
});

describe("fila", () => {
  it("recente vira nível, nº de relatos e simulação", () => {
    expect(toQueueStatus(parseFila(FILA_JSON)!)).toEqual({
      estado: "recente",
      nivel: "media",
      relatos: 4,
      simulacao: true,
    });
  });

  it("histórico e indisponível", () => {
    const base = FILA_JSON.agregado;
    expect(toQueueStatus({ agregado: { ...base, estado: "historico", categoria: "pouca_gente", simulacao: false } })).toEqual({
      estado: "historico",
      nivel: "curta",
      simulacao: false,
    });
    expect(toQueueStatus({ agregado: { ...base, estado: "indisponivel", categoria: null } })).toEqual({ estado: "indisponivel" });
  });

  it("recente sem categoria nunca inventa nível", () => {
    const agregado = { ...FILA_JSON.agregado, categoria: null };
    expect(toQueueStatus({ agregado } as never)).toEqual({ estado: "indisponivel" });
  });

  it("parseFila recusa formato inesperado", () => {
    expect(parseFila({ agregado: { estado: "x" } })).toBeNull();
    expect(parseFila({})).toBeNull();
  });
});

describe("relato de fila", () => {
  it("monta o corpo com categoria do backend e status atendido", () => {
    expect(buildQueueReportBody("a:b", "longa", "h".repeat(64), "1_a_2_horas")).toEqual({
      ofertaId: "a:b",
      categoria: "muito_cheia",
      statusAtendimento: "atendido",
      tempoNaUnidade: "1_a_2_horas",
      deviceHash: "h".repeat(64),
    });
  });

  it("manda tempoNaUnidade null quando a pessoa pula a pergunta do tempo", () => {
    const body = buildQueueReportBody("a:b", "curta", "h".repeat(64), null);
    expect(body.tempoNaUnidade).toBeNull();
    expect(JSON.parse(JSON.stringify(body))).toHaveProperty("tempoNaUnidade", null);
  });

  it("reportAttemptKey muda com o tempo informado e é estável para o mesmo relato", () => {
    const withTime = buildQueueReportBody("a:b", "media", "h1", "30_a_59_min");
    const skipped = buildQueueReportBody("a:b", "media", "h1", null);
    expect(reportAttemptKey(withTime)).toBe(reportAttemptKey({ ...withTime }));
    expect(reportAttemptKey(withTime)).not.toBe(reportAttemptKey(skipped));
    expect(reportAttemptKey(withTime)).not.toBe(reportAttemptKey({ ...withTime, tempoNaUnidade: "1_a_2_horas" }));
    expect(reportAttemptKey(skipped)).not.toBe(reportAttemptKey({ ...skipped, categoria: "muito_cheia" }));
  });

  it("traduz o status HTTP", () => {
    expect([201, 200, 429, 409, 503, 400].map(outcomeFromStatus)).toEqual(["ok", "ok", "limite", "erro", "erro", "erro"]);
  });

  it("IdempotencyKeys repete a chave até a liberação", () => {
    let n = 0;
    const keys = new IdempotencyKeys(() => `k${++n}`);
    expect(keys.forAttempt("a")).toBe("k1");
    expect(keys.forAttempt("a")).toBe("k1");
    expect(keys.forAttempt("b")).toBe("k2");
    keys.release("a");
    expect(keys.forAttempt("a")).toBe("k3");
  });
});
