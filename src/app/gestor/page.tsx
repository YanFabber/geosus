import type { Metadata } from "next";
import { AppHeader } from "@/components/base/AppHeader";
import { ManagerPanel } from "@/components/occupancy/ManagerPanel";

export const metadata: Metadata = { title: "Painel do gestor | GeoSUS" };

export default function GestorPage() {
  return (
    <>
      <AppHeader back={{ href: "/mapa" }} />
      <main className="mx-auto w-full max-w-[420px] flex-1 space-y-4 px-4 py-4">
        <ManagerPanel />
      </main>
    </>
  );
}
