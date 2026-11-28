import type { ReactNode } from "react";
import { Info, SearchX } from "lucide-react";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import { searchUrl } from "@/lib/ui/maps-url";

const SEARCH_UPA_QUERY = "UPA em João Pessoa";

export function NoUnitsState() {
  return (
    <section role="status" aria-labelledby="no-units" className="space-y-3 rounded-2xl border border-divider bg-card p-4">
      <h2 id="no-units" className="flex items-start gap-2 text-lg font-semibold text-ink">
        <SearchX aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        Não achamos atendimento confirmado agora para o seu caso.
      </h2>
      <p className="text-base text-ink">
        Isso não quer dizer que não exista. Confirme por telefone ou procure uma UPA.
      </p>
      <PrimaryButton asLink={{ href: searchUrl(SEARCH_UPA_QUERY), external: true }}>
        Procurar UPA no Google Maps
        <span className="sr-only">(abre o Google Maps)</span>
      </PrimaryButton>
    </section>
  );
}

export function NeedBairroState({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="need-bairro" className="space-y-3 rounded-2xl border border-divider bg-card p-4">
      <h2 id="need-bairro" className="text-lg font-semibold text-ink">
        Escolha o seu bairro
      </h2>
      <p className="text-base text-ink">
        O posto de saúde que atende você depende do bairro. Escolha onde você mora ou está.
      </p>
      {children}
    </section>
  );
}

export function UnitsErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <section role="alert" aria-labelledby="units-error" className="space-y-3 rounded-2xl border border-divider bg-card p-4">
      <h2 id="units-error" className="text-lg font-semibold text-ink">
        Não conseguimos carregar as unidades.
      </h2>
      <p className="text-base text-ink">Confira sua internet e tente de novo.</p>
      <PrimaryButton onClick={onRetry}>Tentar de novo</PrimaryButton>
    </section>
  );
}

export function FallbackNotice({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-warn-bg p-3 text-base font-medium text-warn">
      <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      {text}
    </p>
  );
}
