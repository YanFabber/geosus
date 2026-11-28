import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandMark } from "./BrandMark";

interface AppHeaderProps {
  back?: { href: string; label?: string };
  wide?: boolean;
}

/** Cabeçalho de 56px com degradê (único uso do degradê) e "Voltar" opcional. */
export function AppHeader({ back, wide = false }: AppHeaderProps) {
  return (
    <header className="text-brand-fg" style={{ background: "var(--header-gradient)" }}>
      <div className={cn("mx-auto flex h-14 items-center justify-between px-4", wide ? "max-w-5xl" : "max-w-[420px]")}>
        <div className="flex items-center gap-2">
          <BrandMark />
          <span className="text-lg font-semibold">GeoSUS</span>
        </div>
        {back ? (
          <Link
            href={back.href}
            className="-mr-2 flex min-h-12 items-center gap-1 rounded-lg px-2 text-base font-medium text-brand-fg underline-offset-4 hover:underline focus-visible:outline-white"
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
            {back.label ?? "Voltar"}
          </Link>
        ) : null}
      </div>
    </header>
  );
}
