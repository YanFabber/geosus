import type { Metadata } from "next";
import { AppHeader } from "@/components/base/AppHeader";
import { BottomTabs } from "@/components/base/BottomTabs";
import { MapaView } from "@/components/map/MapaView";

export const metadata: Metadata = { title: "Mapa das unidades | GeoSUS" };

export default function MapaPage() {
  return (
    <div className="flex h-dvh flex-col">
      <AppHeader />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[420px] space-y-3 px-4 py-4">
          <MapaView />
        </div>
      </main>
      <div className="border-t border-divider bg-white pt-1">
        <BottomTabs active="mapa" />
      </div>
    </div>
  );
}
