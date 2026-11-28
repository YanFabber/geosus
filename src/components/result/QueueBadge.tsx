import { FlaskConical, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { QueueStatus } from "@/lib/ui/contracts";
import {
  isSimulatedQueue,
  QUEUE_PRIORITY_NOTE,
  queueLevelPeople,
  queueLine,
  SIMULATION_LABEL,
} from "@/lib/ui/queue-display";

interface QueueBadgeProps {
  status: QueueStatus;
}

/**
 * Movimento da unidade, sempre com texto, recência e nº de relatos (ou "sem dados").
 * Nunca é o único sinal na tela: a orientação por sintoma vem antes.
 */
export function QueueBadge({ status }: QueueBadgeProps) {
  return (
    <div className="rounded-xl bg-surface p-3">
      {/* Abaixo de 15rem (zoom de 200% no celular) os bonecos sobem para cima do texto: lado a lado,
          a palavra "Movimento:" não cabia e a página ganhava rolagem horizontal. */}
      <div className="flex items-start gap-2 [@media(max-width:15rem)]:flex-col">
        <PeopleIcons status={status} />
        <p className="min-w-0 font-medium text-ink">{queueLine(status)}</p>
      </div>
      {isSimulatedQueue(status) ? <SimulationTag /> : null}
      <p className="mt-2 text-small text-meta">{QUEUE_PRIORITY_NOTE}</p>
    </div>
  );
}

function SimulationTag() {
  return (
    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-warn-bg px-3 py-1 text-small font-medium text-warn">
      <FlaskConical aria-hidden="true" className="size-4" />
      {SIMULATION_LABEL}
    </p>
  );
}

function PeopleIcons({ status }: { status: QueueStatus }) {
  if (status.estado === "indisponivel") {
    return <Users aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-meta opacity-50" />;
  }
  const filled = queueLevelPeople(status.nivel);
  return (
    <span aria-hidden="true" className="mt-0.5 flex shrink-0 gap-0.5 text-brand">
      {[1, 2, 3].map((n) => (
        <User key={n} className={cn("size-5", n > filled && "opacity-25")} />
      ))}
    </span>
  );
}
