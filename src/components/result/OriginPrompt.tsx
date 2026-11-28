"use client";

import { useState } from "react";
import { LocateFixed } from "lucide-react";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import type { Origem } from "@/lib/ui/contracts";

// PROVISÓRIO: trocar por `LocationPicker variant="full"` (Frente 1, src/components/flow/) quando
// ele entrar na master. Sem ele não há seletor de bairro; só GPS, pedido no toque (AGENTS.md, regra 9).

interface OriginPromptProps {
  onChange: (origem: Origem) => void;
}

const GEO_OPTIONS: PositionOptions = { timeout: 8000, maximumAge: 60000 };

export function OriginPrompt({ onChange }: OriginPromptProps) {
  const [status, setStatus] = useState<"idle" | "asking" | "failed">("idle");

  function ask(): void {
    if (!("geolocation" in navigator)) return setStatus("failed");
    setStatus("asking");
    navigator.geolocation.getCurrentPosition(
      (pos) => onChange({ tipo: "gps", lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setStatus("failed"),
      GEO_OPTIONS,
    );
  }

  return (
    <section aria-labelledby="origin-title" className="space-y-3 rounded-2xl border border-divider bg-card p-4">
      <h2 id="origin-title" className="text-lg font-semibold text-ink">
        Onde você está?
      </h2>
      <p className="text-base text-ink">Precisamos saber para mostrar a unidade mais perto.</p>
      <PrimaryButton loading={status === "asking"} onClick={ask}>
        <LocateFixed aria-hidden="true" className="size-5" />
        Usar minha localização
      </PrimaryButton>
      <p role="status" aria-live="polite" className="text-small font-medium text-warn">
        {status === "failed" ? "Não achamos sua localização. Tente de novo." : ""}
      </p>
    </section>
  );
}
