import type { Metadata } from "next";
import { AppHeader } from "@/components/base/AppHeader";
import { StaffCheckin } from "@/components/occupancy/StaffCheckin";

export const metadata: Metadata = { title: "Lotação da unidade | GeoSUS" };

export default function UnidadePage() {
  return (
    <>
      <AppHeader back={{ href: "/mapa" }} />
      <main className="mx-auto w-full max-w-[420px] flex-1 space-y-4 px-4 py-4">
        <StaffCheckin />
      </main>
    </>
  );
}
