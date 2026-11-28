import { Info } from "lucide-react";

const MESSAGES = {
  demo: "Modo demonstração: respostas prontas, sem IA.",
  mock: "Dados de exemplo: o servidor ainda não respondeu.",
} as const;

export function DemoBanner({ kind }: { kind: "demo" | "mock" }) {
  return (
    <div className="bg-warn-bg text-warn">
      <p className="mx-auto flex max-w-[420px] items-center gap-2 px-4 py-2 text-small font-medium">
        <Info aria-hidden="true" className="size-4 shrink-0" />
        {MESSAGES[kind]}
      </p>
    </div>
  );
}
