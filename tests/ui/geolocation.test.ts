import { describe, expect, it } from "vitest";
import { BAIRROS } from "../../src/lib/ui/bairros";
import {
  GEO_OPTIONS,
  type GeoErrorLike,
  type GeoPositionLike,
  type GeolocationLike,
  geoErrorMessage,
  mapGeoError,
  requestPosition,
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
  it("usa o texto do plano para negado e para os demais erros", () => {
    expect(geoErrorMessage("negado")).toBe("Sem acesso à localização. Escolha seu bairro.");
    expect(geoErrorMessage("timeout")).toBe("Não achamos sua localização. Escolha seu bairro.");
    expect(mapGeoError(99)).toBe("indisponivel");
  });

  it("lista 33 bairros sem repetição", () => {
    expect(BAIRROS).toHaveLength(33);
    expect(new Set(BAIRROS).size).toBe(BAIRROS.length);
    expect(BAIRROS).toContain("Bancários");
  });
});
