"use client";

import { useId, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { DEMO_UNITS } from "@/lib/ui/demo-units";
import { agoLabel, LOTACAO_OPTIONS, lotacaoLabel } from "@/lib/ui/occupancy";
import { cn } from "@/lib/utils";
import { useOccupancy } from "./useOccupancy";

const TONE = {
  tranquilo: "border-ok bg-ok-bg text-ok",
  moderado: "border-warn bg-warn-bg text-warn",
  lotado: "border-alarm bg-alarm-bg text-alarm",
} as const;

/** Tela do funcionário: uma pergunta, três botões. É o que a notificação de 3 em 3 horas abre. */
export function StaffCheckin() {
  const selectId = useId();
  const { ready, get, report } = useOccupancy();
  const [unitId, setUnitId] = useState(DEMO_UNITS[0]?.id ?? "");
  const current = ready ? get(unitId) : null;
  const answered = current && !current.simulacao ? current : null;

  return (
    <>
      <div>
        <p className="text-small font-medium text-meta">Para a equipe da unidade</p>
        <h1 className="text-2xl font-semibold text-ink">Como está a unidade agora?</h1>
        <p className="mt-1 text-base text-ink">
          Um toque basta. A resposta ajuda a encaminhar as pessoas para onde há menos espera.
        </p>
      </div>

      <div>
        <label htmlFor={selectId} className="block text-base font-medium text-ink">
          Unidade
        </label>
        <select
          id={selectId}
          value={unitId}
          onChange={(e) => setUnitId(e.target.value)}
          className="mt-1 min-h-12 w-full rounded-xl border-[1.5px] border-line bg-white px-3 text-base text-ink"
        >
          {DEMO_UNITS.map((u) => (
            <option key={u.id} value={u.id}>
              {u.nome}
            </option>
          ))}
        </select>
      </div>

      <div role="group" aria-label="Lotação agora" className="space-y-2">
        {LOTACAO_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={answered?.nivel === o.id}
            onClick={() => report(unitId, o.id)}
            className={cn(
              "flex min-h-16 w-full flex-col items-start justify-center rounded-2xl border-2 px-4 py-2 text-left",
              TONE[o.id],
              answered?.nivel === o.id && "ring-2 ring-brand ring-offset-2",
            )}
          >
            <span className="text-xl font-bold">{o.label}</span>
            <span className="text-base text-ink">{o.hint}</span>
          </button>
        ))}
      </div>

      <div role="status" aria-live="polite">
        {answered ? (
          <p className="flex items-start gap-2 rounded-2xl border border-divider bg-white p-4 text-base text-ink">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-ok" />
            <span>
              Registrado: <strong>{lotacaoLabel(answered.nivel)}</strong> ({agoLabel(answered.minutosAtras)}). Vamos
              perguntar de novo em 3 horas. Mudou antes disso? Toque em outra opção.
            </span>
          </p>
        ) : null}
      </div>

      <p className="text-small text-meta">
        Protótipo: a resposta fica só neste aparelho. Nenhum dado de paciente é pedido.
      </p>
    </>
  );
}
