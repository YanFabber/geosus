"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Info } from "lucide-react";
import { mockBanners } from "@/lib/ui/banner-registry";

const MESSAGES = {
  demo: "Modo demonstração: respostas prontas, sem IA.",
  mock: "Dados de exemplo: o servidor ainda não respondeu.",
} as const;

function useMockBannerOnScreen(): boolean {
  return useSyncExternalStore(mockBanners.subscribe, mockBanners.hasMock, () => false);
}

/** Faixa fina sob o header. "mock" tem prioridade: com ela na tela, "demo" não aparece. */
export function DemoBanner({ kind }: { kind: "demo" | "mock" }) {
  const mockOnScreen = useMockBannerOnScreen();

  useEffect(() => {
    if (kind === "mock") return mockBanners.register();
  }, [kind]);

  if (kind === "demo" && mockOnScreen) return null;
  return (
    <div className="bg-warn-bg text-warn">
      <p className="mx-auto flex max-w-[420px] items-center gap-2 px-4 py-1.5 text-small font-medium">
        <Info aria-hidden="true" className="size-4 shrink-0" />
        {MESSAGES[kind]}
      </p>
    </div>
  );
}
