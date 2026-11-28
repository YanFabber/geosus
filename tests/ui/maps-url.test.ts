import { describe, expect, it } from "vitest";
import { appleDirectionsUrl, directionsUrl, googleDirections2D, searchUrl } from "../../src/lib/ui/maps-url";

describe("directionsUrl", () => {
  it("monta a rota do Google Maps com lat,lng", () => {
    expect(directionsUrl(-7.14829, -34.84237)).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=-7.14829,-34.84237",
    );
  });

  it("recusa coordenada inválida com o valor recebido na mensagem", () => {
    expect(() => directionsUrl(Number.NaN, -34.8)).toThrow(/NaN/);
  });
});

describe("appleDirectionsUrl", () => {
  it("leva às direções de carro enviando somente o destino da unidade", () => {
    const url = new URL(appleDirectionsUrl(-7.14829, -34.84237));
    expect(url.origin + url.pathname).toBe("https://maps.apple.com/directions");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      destination: "-7.14829,-34.84237",
      mode: "driving",
    });
  });
});

describe("googleDirections2D", () => {
  it("abre em 2D e preserva o destino e modo de trajeto recebidos do backend", () => {
    const route = "https://www.google.com/maps/dir/?api=1&destination=-7.14829%2C-34.84237&travelmode=walking";
    const result = new URL(googleDirections2D(route));
    expect(result.origin + result.pathname).toBe("https://www.google.com/maps/dir/");
    expect(Object.fromEntries(result.searchParams)).toEqual({
      api: "1",
      destination: "-7.14829,-34.84237",
      travelmode: "walking",
      force: "canvas",
    });
  });

  it("preserva links para outros serviços", () => {
    const route = "https://maps.apple.com/directions?destination=-7.14829%2C-34.84237";
    expect(googleDirections2D(route)).toBe(route);
  });
});

describe("searchUrl", () => {
  it("codifica a consulta", () => {
    expect(searchUrl("UPA João Pessoa")).toBe(
      "https://www.google.com/maps/search/?api=1&query=UPA%20Jo%C3%A3o%20Pessoa",
    );
  });
});
