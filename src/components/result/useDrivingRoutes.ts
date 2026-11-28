"use client";

import { useEffect, useState } from "react";
import { drivingRoutesResponse, type DrivingRoute } from "@/lib/geo/driving-routes";

type RouteQuery = {
  origem: { lat: number; lng: number };
  ofertas: string[];
};

export function useDrivingRoutes(query: RouteQuery | null) {
  const body = query ? JSON.stringify(query) : null;
  const [result, setResult] = useState<{ body: string; routes: DrivingRoute[] }>();

  useEffect(() => {
    if (!body) return;
    const controller = new AbortController();
    async function load(payload: string) {
      try {
        const response = await fetch("/api/routes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          signal: controller.signal,
        });
        if (response.status !== 200) return;
        const parsed = drivingRoutesResponse.safeParse(await response.json());
        if (parsed.success && !controller.signal.aborted) {
          setResult({ body: payload, routes: parsed.data.rotas });
        }
      } catch {
        // Os cartões continuam com a estimativa local se o roteador falhar.
      }
    }
    void load(body);
    return () => controller.abort();
  }, [body]);

  return result?.body === body ? result.routes : [];
}
