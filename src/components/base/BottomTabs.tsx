import Link from "next/link";
import { Map, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "chat", href: "/", label: "Chat", Icon: MessageCircle },
  { id: "mapa", href: "/mapa", label: "Mapa", Icon: Map },
] as const;

/** Abas fixas do rodapé (Figma: Chat | Mapa). Ex.: <BottomTabs active="chat" /> */
export function BottomTabs({ active }: { active: "chat" | "mapa" }) {
  return (
    <nav
      aria-label="Seções"
      className="mx-auto flex w-full max-w-[420px] gap-2 px-4 pt-1"
      style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
    >
      {TABS.map(({ id, href, label, Icon }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === active ? "page" : undefined}
          className={cn(
            "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl text-base font-semibold text-brand",
            id === active && "bg-ok-bg",
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
