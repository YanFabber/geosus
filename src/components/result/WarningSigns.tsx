import type { ReactNode } from "react";
import { AlertTriangle, Phone } from "lucide-react";
import type { Servico } from "@/lib/ui/contracts";
import { CALL_192_SIGNS, goToUpaSigns } from "@/lib/ui/result-copy";

// Compactos para a unidade indicada caber sem rolar em 390px (ok do humano, 28/11/2026).
// Os sinais mais comuns ficam sempre visíveis; a lista completa abre em "Ver todos os sinais".
const CALL_192_SUMMARY = "Ligue 192 se tiver dor no peito, falta de ar forte ou desmaio";
const GO_TO_UPA_SUMMARY = "Vá à UPA hoje se a febre não baixar, o vômito não parar ou a dor piorar";

interface WarningSignsProps {
  servico: Servico;
}

/** Sinais de piora: 192 para todos; "Vá à UPA hoje" só para quem foi indicado a um posto. */
export function WarningSigns({ servico }: WarningSignsProps) {
  const upaSigns = goToUpaSigns(servico);
  return (
    <div className="space-y-3">
      <SignsBlock
        id="warn-192"
        tone="border-alarm bg-alarm-bg text-alarm"
        icon={<Phone aria-hidden="true" className="mt-1 size-5 shrink-0" />}
        summary={CALL_192_SUMMARY}
        items={CALL_192_SIGNS}
      />
      {upaSigns.length > 0 ? (
        <SignsBlock
          id="warn-upa"
          tone="border-warn bg-warn-bg text-warn"
          icon={<AlertTriangle aria-hidden="true" className="mt-1 size-5 shrink-0" />}
          summary={GO_TO_UPA_SUMMARY}
          items={upaSigns}
        />
      ) : null}
    </div>
  );
}

interface SignsBlockProps {
  id: string;
  tone: string;
  icon: ReactNode;
  summary: string;
  items: readonly string[];
}

function SignsBlock({ id, tone, icon, summary, items }: SignsBlockProps) {
  return (
    <section aria-labelledby={id} className={`rounded-xl border-2 px-4 pt-3 pb-1 ${tone}`}>
      <h2 id={id} className="flex items-start gap-2 text-lg leading-snug font-semibold">
        {icon}
        {summary}
      </h2>
      <details className="pl-7">
        <summary className="flex min-h-12 cursor-pointer items-center text-base font-medium text-ink underline underline-offset-4">
          Ver todos os sinais
        </summary>
        <ul className="mb-3 list-disc space-y-1 pl-5 text-base text-ink">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}
