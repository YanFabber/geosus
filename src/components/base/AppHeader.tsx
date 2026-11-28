import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { BrandMark } from "./BrandMark";

interface AppHeaderProps {
  back?: { href: string; label?: string };
}

/**
 * Cabeçalho branco de 56px com a marca colorida ("Geo" navy, "SUS" verde), como no Figma,
 * e "Voltar" opcional. O degradê saiu em 28/11/2026 por decisão de identidade visual.
 */
export function AppHeader({ back }: AppHeaderProps) {
  return (
    <header className="border-b border-divider bg-card">
      {/* min-h + wrap: com zoom de 200% (tela de ~195px) marca e "Voltar" não cabem lado a lado e
          empurravam a página para os lados; aí o "Voltar" desce para a linha de baixo. */}
      <div className="mx-auto flex min-h-14 max-w-[420px] flex-wrap items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <BrandMark />
          <span className="text-xl font-bold tracking-tight">
            <span className="text-brand">Geo</span>
            <span className="text-brand-leaf">SUS</span>
          </span>
        </div>
        {back ? (
          <Link
            href={back.href}
            className="-mr-2 ml-auto flex min-h-12 items-center gap-1 rounded-lg px-2 text-base font-medium text-brand underline-offset-4 hover:underline"
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
            {back.label ?? "Voltar"}
          </Link>
        ) : null}
      </div>
    </header>
  );
}
