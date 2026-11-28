import { afterEach, describe, expect, it, vi } from "vitest";
import { lookupDrivingRoutes } from "../src/lib/geo/driving-routes";

const origin = { lat: -7.1547123, lng: -34.8928123 };
const destinations = [
  { ofertaId: "upa-cruz-das-armas:upa", lat: -7.14331, lng: -34.89119 },
  { ofertaId: "upa-bancarios:upa", lat: -7.14829, lng: -34.84237 },
];

afterEach(() => vi.unstubAllGlobals());

describe("consulta de tempo pelas ruas", () => {
  it("consulta as ofertas em lote e preserva a associação quando falta uma rota", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({
      code: "Ok",
      distances: [[null, 6520]],
      durations: [[null, 1012.3]],
    }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(lookupDrivingRoutes("https://roteador.example/routing/", origin, destinations, new AbortController().signal))
      .resolves.toEqual([{ ofertaId: "upa-bancarios:upa", distanciaMetros: 6520, duracaoSegundos: 1012.3 }]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url.pathname).toBe("/routing/table/v1/driving/-34.8928,-7.1547;-34.8912,-7.1433;-34.8424,-7.1483");
    expect(url.searchParams.get("sources")).toBe("0");
    expect(url.searchParams.get("destinations")).toBe("1;2");
    expect(options).toMatchObject({ cache: "no-store", redirect: "error" });
  });

  it("rejeita matriz com destinos faltando, em vez de trocar as unidades", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      code: "Ok",
      distances: [[500]],
      durations: [[100]],
    })));

    await expect(lookupDrivingRoutes("https://roteador.example", origin, destinations, new AbortController().signal))
      .rejects.toThrow("matriz incompleta");
  });
});
