import { describe, expect, it } from "vitest";
import { bairroAt } from "../../src/lib/ui/bairro-geography";
import { BAIRROS } from "../../src/lib/ui/bairros";
import {
  GEO_OPTIONS,
  type GeoErrorLike,
  type GeoPositionLike,
  type GeolocationLike,
  geoErrorMessage,
  mapGeoError,
  requestPosition,
  watchPosition,
  type GeoOutcome,
} from "../../src/lib/ui/geolocation";

class FakeGeolocation implements GeolocationLike {
  optionsSeen: unknown = null;

  constructor(private readonly reply: GeoPositionLike | GeoErrorLike | "lanca") {}

  getCurrentPosition(
    success: (p: GeoPositionLike) => void,
    failure: (e: GeoErrorLike) => void,
    options?: unknown,
  ): void {
    this.optionsSeen = options;
    if (this.reply === "lanca") throw new Error("bloqueado");
    if ("coords" in this.reply) success(this.reply);
    else failure(this.reply);
  }
}

describe("requestPosition", () => {
  it("devolve lat/lng e usa timeout de 8 s com cache de 60 s", async () => {
    const geo = new FakeGeolocation({ coords: { latitude: -7.12, longitude: -34.86 } });
    expect(await requestPosition(geo)).toEqual({ ok: true, lat: -7.12, lng: -34.86 });
    expect(geo.optionsSeen).toEqual(GEO_OPTIONS);
    expect(GEO_OPTIONS.timeout).toBe(8000);
    expect(GEO_OPTIONS.maximumAge).toBe(60000);
  });

  it("mapeia negado, timeout e indisponível", async () => {
    expect(await requestPosition(new FakeGeolocation({ code: 1 }))).toEqual({ ok: false, kind: "negado" });
    expect(await requestPosition(new FakeGeolocation({ code: 3 }))).toEqual({ ok: false, kind: "timeout" });
    expect(await requestPosition(new FakeGeolocation({ code: 2 }))).toEqual({ ok: false, kind: "indisponivel" });
  });

  it("sem API ou com exceção vira indisponível", async () => {
    expect(await requestPosition(undefined)).toEqual({ ok: false, kind: "indisponivel" });
    expect(await requestPosition(new FakeGeolocation("lanca"))).toEqual({ ok: false, kind: "indisponivel" });
  });
});

describe("mensagens e bairros", () => {
  it("distingue permissão negada, prazo esgotado e posição indisponível", () => {
    expect(geoErrorMessage("negado")).toContain("permissões do navegador");
    expect(geoErrorMessage("timeout")).toContain("demorou a responder");
    expect(geoErrorMessage("indisponivel")).toContain("ajustes do dispositivo");
    expect(mapGeoError(99)).toBe("indisponivel");
  });

  it("lista 33 bairros sem repetição", () => {
    expect(BAIRROS).toHaveLength(33);
    expect(new Set(BAIRROS).size).toBe(BAIRROS.length);
    expect(BAIRROS).toContain("Bancários");
  });
});

describe("GPS ao vivo", () => {
  it("publica novas coordenadas e encerra o monitor ao sair", () => {
    const updates: GeoOutcome[] = [];
    const stopped: number[] = [];
    const stop = watchPosition({
      watchPosition(success, failure) {
        success({ coords: { latitude: -7.12, longitude: -34.86 } });
        success({ coords: { latitude: -7.13, longitude: -34.85 } });
        failure({ code: 3 });
        return 42;
      },
      clearWatch: (id) => stopped.push(id),
    }, (outcome) => updates.push(outcome));

    expect(updates).toEqual([
      { ok: true, lat: -7.12, lng: -34.86 },
      { ok: true, lat: -7.13, lng: -34.85 },
      { ok: false, kind: "timeout" },
    ]);
    stop();
    expect(stopped).toEqual([42]);
  });

  it("identifica Bancários pela malha do IBGE e não inventa bairro fora de João Pessoa", async () => {
    expect(await bairroAt({ lat: -7.145, lng: -34.843 })).toBe("Bancários");
    expect(await bairroAt({ lat: -3.73, lng: -38.52 })).toBeUndefined();
  });
});
