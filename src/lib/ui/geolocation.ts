export type GeoErrorKind = "negado" | "timeout" | "indisponivel";

export type GeoOutcome =
  | { ok: true; lat: number; lng: number }
  | { ok: false; kind: GeoErrorKind };

export interface GeoPositionLike {
  coords: { latitude: number; longitude: number };
}

export interface GeoErrorLike {
  code: number;
}

export interface GeolocationLike {
  getCurrentPosition(
    success: (position: GeoPositionLike) => void,
    failure: (error: GeoErrorLike) => void,
    options?: { timeout?: number; maximumAge?: number; enableHighAccuracy?: boolean },
  ): void;
}

export const GEO_OPTIONS = { timeout: 8000, maximumAge: 60000, enableHighAccuracy: false } as const;

// Códigos da especificação: 1 = permissão negada, 2 = posição indisponível, 3 = tempo esgotado.
export function mapGeoError(code: number): GeoErrorKind {
  if (code === 1) return "negado";
  if (code === 3) return "timeout";
  return "indisponivel";
}

export function geoErrorMessage(kind: GeoErrorKind): string {
  if (kind === "negado") return "Sem acesso à localização. Escolha seu bairro.";
  return "Não achamos sua localização. Escolha seu bairro.";
}

/** Pede a posição. Só chamar depois de um toque da pessoa (consentimento). Nunca lança. */
export function requestPosition(geo: GeolocationLike | undefined): Promise<GeoOutcome> {
  if (!geo) return Promise.resolve({ ok: false, kind: "indisponivel" });
  return new Promise((resolve) => {
    try {
      geo.getCurrentPosition(
        (p) => resolve({ ok: true, lat: p.coords.latitude, lng: p.coords.longitude }),
        (e) => resolve({ ok: false, kind: mapGeoError(e.code) }),
        GEO_OPTIONS,
      );
    } catch {
      resolve({ ok: false, kind: "indisponivel" });
    }
  });
}
