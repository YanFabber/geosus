import { describe, expect, it } from "vitest";
import { directionsUrl, searchUrl } from "../../src/lib/ui/maps-url";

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

describe("searchUrl", () => {
  it("codifica a consulta", () => {
    expect(searchUrl("UPA João Pessoa")).toBe(
      "https://www.google.com/maps/search/?api=1&query=UPA%20Jo%C3%A3o%20Pessoa",
    );
  });
});
