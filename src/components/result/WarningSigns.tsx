import { AlertTriangle, Phone } from "lucide-react";
import type { Servico } from "@/lib/ui/contracts";
import { CALL_192_SIGNS, goToUpaSigns } from "@/lib/ui/result-copy";

interface WarningSignsProps {
  servico: Servico;
}

/** Sinais de piora: 192 para todos; "Vá à UPA hoje" só para quem foi indicado a um posto. */
export function WarningSigns({ servico }: WarningSignsProps) {
  const upaSigns = goToUpaSigns(servico);
  return (
    <div className="space-y-3">
      <section aria-labelledby="warn-192" className="rounded-xl border-2 border-alarm bg-alarm-bg p-4">
        <h2 id="warn-192" className="flex items-center gap-2 text-lg font-semibold text-alarm">
          <Phone aria-hidden="true" className="size-5 shrink-0" />
          Ligue 192 se tiver
        </h2>
        <SignList items={CALL_192_SIGNS} />
      </section>
      {upaSigns.length > 0 ? (
        <section aria-labelledby="warn-upa" className="rounded-xl border-2 border-warn bg-warn-bg p-4">
          <h2 id="warn-upa" className="flex items-center gap-2 text-lg font-semibold text-warn">
            <AlertTriangle aria-hidden="true" className="size-5 shrink-0" />
            Vá à UPA hoje se tiver
          </h2>
          <SignList items={upaSigns} />
        </section>
      ) : null}
    </div>
  );
}

function SignList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5 text-base text-ink">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
