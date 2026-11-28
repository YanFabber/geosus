import { PageShell } from "@/components/base/PageShell";
import { RelatoForm } from "@/components/flow/RelatoForm";

export default function HomePage() {
  return (
    <PageShell>
      <h1 className="text-2xl font-semibold text-ink">Para onde ir?</h1>
      <p className="mb-4 mt-1 text-base text-ink">
        Conte o que está sentindo. Indicamos a unidade do SUS certa, perto de você.
      </p>
      <RelatoForm />
    </PageShell>
  );
}
