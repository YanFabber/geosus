import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AppHeader } from "./AppHeader";
import { Call192Bar } from "./Call192Bar";
import { DemoBanner } from "./DemoBanner";

interface PageShellProps {
  children: ReactNode;
  back?: { href: string; label?: string };
  hideCall192?: boolean;
  wide?: boolean;
}

// Só booleano: nenhum valor de chave chega ao cliente (AGENTS.md, regra 10).
function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" || !process.env.GROQ_API_KEY;
}

/** Header + coluna única + barra 192. Use em toda página; um único <main> por tela. */
export function PageShell({ children, back, hideCall192 = false, wide = false }: PageShellProps) {
  return (
    <>
      <AppHeader back={back} wide={wide} />
      {isDemoMode() ? <DemoBanner kind="demo" /> : null}
      <main className={cn("mx-auto w-full flex-1 px-4 pb-40 pt-3", wide ? "max-w-5xl sm:pt-6" : "max-w-[420px]")}>{children}</main>
      {hideCall192 ? null : <Call192Bar />}
    </>
  );
}
