import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

interface AppHeaderProps {
  back?: { href: string; label?: string };
  wide?: boolean;
}

/**
 * Cabeçalho branco de 56px com a marca colorida ("Geo" navy, "SUS" verde), como no Figma,
 * e "Voltar" opcional. O degradê saiu em 28/11/2026 por decisão de identidade visual.
 */
export function AppHeader({ back, wide = false }: AppHeaderProps) {
  return (
    <header className="border-b border-divider bg-card">
      {/* min-h + wrap: com zoom de 200% (tela de ~195px) marca e "Voltar" não cabem lado a lado e
          empurravam a página para os lados; aí o "Voltar" desce para a linha de baixo. */}
      <div className={cn("mx-auto flex min-h-14 flex-wrap items-center justify-between px-4", wide ? "max-w-5xl" : "max-w-[420px]")}>
        <div className="flex items-center gap-2">
          <BrandMark />
          <span className="text-xl font-bold tracking-tight">
            <span className="text-brand">Geo</span>
            <span className="text-brand-leaf">SUS</span>
          </span>
        </div>
        <div className="-mr-2 ml-auto flex items-center">
        <ThemeToggle />
        {back ? (
          <Link
            href={back.href}
            className="flex min-h-12 items-center gap-1 rounded-lg px-2 text-base font-medium text-brand underline-offset-4 hover:underline"
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
            {back.label ?? "Voltar"}
          </Link>
        ) : null}
        </div>
      </div>
    </header>
  );
}
