import type { Metadata } from "next";
import { PageShell } from "@/components/base/PageShell";
import { ResultView } from "@/components/result/ResultView";

export const metadata: Metadata = { title: "Sua orientação | GeoSUS" };

export default function ResultadoPage() {
  return (
    <PageShell back={{ href: "/" }} wide>
      <ResultView />
    </PageShell>
  );
}
