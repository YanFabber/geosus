"use client";

import { useEffect, useState } from "react";
import { getUnits } from "@/lib/ui/api-client";
import { isMentalHealthSignal } from "@/lib/ui/alarm-copy";
import type { UnitsResponse } from "@/lib/ui/contracts";
import { useFlowState } from "@/lib/ui/flow-store";
import { AlarmScreen } from "./AlarmScreen";

/** Lê o flow (se houver) e mostra o alarme. Sem estado, mostra a versão genérica na hora. */
export function AlarmView() {
  const flow = useFlowState();
  const origem = flow?.origem ?? null;
  const [nearest, setNearest] = useState<UnitsResponse | null>(null);

  useEffect(() => {
    if (!origem) return;
    let cancelled = false;
    getUnits("hospital", origem)
      .then((result) => {
        if (!cancelled) setNearest(result.value);
      })
      .catch(() => {
        // Sem hospital, a tela mantém a frase genérica; ligar 192 não depende disto.
      });
    return () => {
      cancelled = true;
    };
  }, [origem]);

  const sinal = flow?.alarme?.sinal ?? null;
  return (
    <AlarmScreen
      sinal={sinal}
      motivo={flow?.alarme?.motivo ?? null}
      showCvv={isMentalHealthSignal(sinal)}
      nearest={origem ? nearest : null}
    />
  );
}
