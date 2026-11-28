import { AppHeader } from "@/components/base/AppHeader";
import { DemoBanner } from "@/components/base/DemoBanner";
import { Chat } from "@/components/flow/Chat";

// Só booleano: nenhum valor de chave chega ao cliente (AGENTS.md, regra 10).
function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" || !process.env.GROQ_API_KEY;
}

export default function HomePage() {
  return (
    <div className="flex h-dvh flex-col">
      <AppHeader />
      {isDemoMode() ? <DemoBanner kind="demo" /> : null}
      <Chat />
    </div>
  );
}
