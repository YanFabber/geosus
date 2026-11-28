import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { Call192Bar } from "./Call192Bar";
import { DemoBanner } from "./DemoBanner";

interface PageShellProps {
  children: ReactNode;
  back?: { href: string; label?: string };
  hideCall192?: boolean;
}

// Só booleano: nenhum valor de chave chega ao cliente (AGENTS.md, regra 10).
function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" || !process.env.GROQ_API_KEY;
}

/** Header + coluna única + barra 192. Use em toda página; um único <main> por tela. */
export function PageShell({ children, back, hideCall192 = false }: PageShellProps) {
  return (
    <>
      <AppHeader back={back} />
      {isDemoMode() ? <DemoBanner kind="demo" /> : null}
      <main className="mx-auto w-full max-w-[420px] flex-1 px-4 pb-40 pt-6">{children}</main>
      {hideCall192 ? null : <Call192Bar />}
    </>
  );
}
