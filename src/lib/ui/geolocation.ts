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
  if (kind === "negado") return "Libere a localização nas permissões do navegador ou escolha seu bairro.";
  if (kind === "timeout") return "A localização demorou a responder. Tente de novo ou escolha seu bairro.";
  return "A localização está indisponível. Confira os ajustes do dispositivo ou escolha seu bairro.";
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

export interface GeolocationWatchLike {
  watchPosition(
    success: (position: GeoPositionLike) => void,
    failure: (error: GeoErrorLike) => void,
    options?: { timeout?: number; maximumAge?: number; enableHighAccuracy?: boolean },
  ): number;
  clearWatch(id: number): void;
}

const WATCH_OPTIONS = { timeout: 15000, maximumAge: 0, enableHighAccuracy: true } as const;

/** Mantém a posição atualizada enquanto a tela está aberta, após consentimento. */
export function watchPosition(
  geo: GeolocationWatchLike | undefined,
  onUpdate: (outcome: GeoOutcome) => void,
): () => void {
  if (!geo) return () => {};
  try {
    const id = geo.watchPosition(
      ({ coords }) => onUpdate({ ok: true, lat: coords.latitude, lng: coords.longitude }),
      ({ code }) => onUpdate({ ok: false, kind: mapGeoError(code) }),
      WATCH_OPTIONS,
    );
    return () => geo.clearWatch(id);
  } catch {
    return () => {};
  }
}
