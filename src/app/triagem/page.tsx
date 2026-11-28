import { PageShell } from "@/components/base/PageShell";
import { TriageQuestion } from "@/components/flow/TriageQuestion";

export default function TriagemPage() {
  return (
    <PageShell back={{ href: "/" }}>
      <TriageQuestion />
    </PageShell>
  );
}
