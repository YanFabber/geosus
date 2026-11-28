"use client";

import { useEffect, useState } from "react";
import { bairroAt } from "@/lib/ui/bairro-geography";
import { haversineKm } from "@/lib/ui/backend-adapter";
import type { Origem } from "@/lib/ui/contracts";
import { watchPosition } from "@/lib/ui/geolocation";

type GPS = Extract<Origem, { tipo: "gps" }>;
type Fixes = { base: GPS; current: GPS; reference: GPS; tracking: boolean };

export function useLiveLocation(origem: Origem | null) {
  const gps = origem?.tipo === "gps" ? origem : null;
  const [latest, setLatest] = useState<Fixes | null>(null);

  useEffect(() => {
    if (!gps) return;
    const base = gps;
    let current = base;
    let reference = base;
    let active = true;
    let revision = 0;

    async function accept(position: { lat: number; lng: number }, tracking: boolean) {
      const update = ++revision;
      const bairro = await bairroAt(position).catch(() => undefined);
      if (!active || update !== revision) return;
      current = { tipo: "gps", ...position, bairro };
      if (reference.bairro !== bairro || haversineKm(reference, current) >= 0.2) reference = current;
      setLatest({ base, current, reference, tracking });
    }

    if (!gps.bairro) void accept({ lat: gps.lat, lng: gps.lng }, false);
    const stop = watchPosition(navigator.geolocation, (outcome) => {
      if (!active) return;
      if (outcome.ok) {
        void accept({ lat: outcome.lat, lng: outcome.lng }, true);
      } else {
        revision++;
        setLatest({ base, current, reference, tracking: false });
      }
    });
    return () => {
      active = false;
      stop();
    };
  }, [gps]);

  const fix = latest?.base === gps ? latest : null;
  return { position: fix?.current ?? origem, reference: fix?.reference ?? origem, tracking: fix?.tracking ?? false };
}
