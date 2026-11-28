"use client";

import type { ReactNode } from "react";
import { FlaskConical } from "lucide-react";
import { DEMO_UNITS } from "@/lib/ui/demo-units";
import { DEMAND_BY_BAIRRO, DEMAND_BY_HOUR, ROUTING_TODAY, share } from "@/lib/ui/manager-demo";
import { SIMULATION_LABEL } from "@/lib/ui/queue-display";
import { OccupancyLine } from "./OccupancyLine";
import { useOccupancy } from "./useOccupancy";

/** Painel do gestor: lotação informada pelas unidades e procura anônima por bairro e horário. */
export function ManagerPanel() {
  const { ready, get } = useOccupancy();
  const informed = DEMO_UNITS.filter((u) => get(u.id) !== null);
  const silent = DEMO_UNITS.length - informed.length;
  const maxHour = Math.max(...DEMAND_BY_HOUR.map((d) => d.buscas));
  const maxBairro = Math.max(...DEMAND_BY_BAIRRO.map((d) => d.buscas));
  const { orientacoes, paraPosto, paraUpa, para192 } = ROUTING_TODAY;

  return (
    <>
      <div>
        <p className="text-small font-medium text-meta">Para a gestão municipal</p>
        <h1 className="text-2xl font-semibold text-ink">Painel do gestor</h1>
        <p className="mt-1 text-base text-ink">Dados anônimos e agregados: nenhum relato de paciente aparece aqui.</p>
      </div>

      <Section title="Para onde as pessoas foram orientadas hoje">
        <p className="text-base text-ink">
          <strong className="text-2xl font-bold text-brand">{orientacoes}</strong> orientações
        </p>
        <ul className="mt-2 space-y-2">
          <Bar label="Posto de saúde" value={paraPosto} max={orientacoes} suffix={`${share(paraPosto, orientacoes)}%`} tone="bg-ok" />
          <Bar label="UPA" value={paraUpa} max={orientacoes} suffix={`${share(paraUpa, orientacoes)}%`} tone="bg-warn" />
          <Bar label="Ligar 192" value={para192} max={orientacoes} suffix={`${share(para192, orientacoes)}%`} tone="bg-alarm" />
        </ul>
      </Section>

      <section aria-labelledby="lotacao-titulo" className="rounded-2xl border border-divider bg-white p-4">
        <h2 id="lotacao-titulo" className="text-lg font-semibold text-ink">
          Lotação informada pelas unidades
        </h2>
        {ready ? (
          <>
            <ul className="mt-2 divide-y divide-divider">
              {informed.map((u) => (
                <li key={u.id} className="space-y-1 py-2">
                  <p className="text-base font-semibold text-ink">{u.nome}</p>
                  <OccupancyLine occupancy={get(u.id)} tipo={u.tipo} />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-base text-meta">
              {silent} de {DEMO_UNITS.length} unidades sem resposta nas últimas 3 horas.
            </p>
          </>
        ) : null}
      </section>

      <Section title="Procura por horário">
        <ul className="space-y-2">
          {DEMAND_BY_HOUR.map((d) => (
            <Bar key={d.hora} label={d.hora} value={d.buscas} max={maxHour} suffix={String(d.buscas)} tone="bg-brand" />
          ))}
        </ul>
      </Section>

      <Section title="Bairros com mais procura">
        <ul className="space-y-2">
          {DEMAND_BY_BAIRRO.map((d) => (
            <Bar key={d.bairro} label={d.bairro} value={d.buscas} max={maxBairro} suffix={String(d.buscas)} tone="bg-brand" />
          ))}
        </ul>
      </Section>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-divider bg-white p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-warn-bg px-2 py-0.5 text-small font-medium text-warn">
          <FlaskConical aria-hidden="true" className="size-3.5" />
          {SIMULATION_LABEL}
        </span>
      </div>
      {children}
    </section>
  );
}

function Bar(props: { label: string; value: number; max: number; suffix: string; tone: string }) {
  const { label, value, max, suffix, tone } = props;
  return (
    <li className="text-base text-ink">
      <span className="flex justify-between gap-2">
        <span>{label}</span>
        <span className="font-semibold">{suffix}</span>
      </span>
      <span aria-hidden="true" className="mt-1 block h-2.5 rounded-full bg-surface">
        <span className={`block h-full rounded-full ${tone}`} style={{ width: `${Math.round((value / max) * 100)}%` }} />
      </span>
    </li>
  );
}
