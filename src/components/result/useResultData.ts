"use client";

import { useCallback, useEffect, useState } from "react";
import { getQueue, lookupUnits } from "@/lib/ui/api-client";
import type { DataSource, Origem, QueueStatus, Servico, Urgencia, UnitsResponse } from "@/lib/ui/contracts";
import { shouldShowQueue } from "@/lib/ui/queue-display";
import { buildCards, type UnitCardData } from "@/lib/ui/result-cards";

export type ResultData =
  | { status: "loading" }
  | { status: "none" }
  | { status: "needBairro" }
  | { status: "alarm" }
  | { status: "error" }
  | {
      status: "ok";
      units: UnitsResponse;
      cards: UnitCardData[];
      agora: Date;
      source: DataSource;
      queues: Record<string, QueueStatus>;
      queuesLoaded: boolean;
    };

type Settled = { key: string } & Exclude<ResultData, { status: "loading" }>;

interface Query {
  servico: Servico;
  urgencia: Urgencia;
  origem: Origem | null;
}

function originKey(origem: Origem): string {
  return origem.tipo === "gps" ? `gps:${origem.lat},${origem.lng}:${origem.bairro ?? ""}` : `bairro:${origem.bairro}`;
}

async function loadQueues(
  cards: UnitCardData[],
  servico: Servico,
  urgencia: Urgencia,
): Promise<Record<string, QueueStatus>> {
  const entries = await Promise.all(
    cards
      .filter((c) => shouldShowQueue({ abertaAgora: c.abertaAgora, urgencia, servico }))
      .map(async (c) => {
        // unidade.id já é o id da oferta (ver toUiUnit em backend-adapter.ts)
        const { value } = await getQueue(c.unidade.id);
        return [c.unidade.id, value] as const;
      }),
  );
  return Object.fromEntries(entries);
}

/**
 * Busca unidades e, depois, o movimento de cada cartão aberto (a lista aparece antes da fila).
 * "Carregando" é derivado da chave da consulta, sem setState síncrono em efeito.
 * Ex.: const { data, retry } = useResultData({ servico: "upa", urgencia: "urgente", origem });
 */
export function useResultData({ servico, urgencia, origem }: Query): { data: ResultData; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled | null>(null);
  const key = origem ? `${servico}|${originKey(origem)}|${attempt}` : null;

  useEffect(() => {
    if (!origem || !key) return;
    let cancelled = false;
    const publish = (next: Settled): void => {
      if (!cancelled) setSettled(next);
    };
    const agora = new Date();
    lookupUnits(servico, origem, fetch, agora)
      .then(async ({ value: lookup, source }) => {
        if (lookup.kind === "none") return publish({ key, status: "none" });
        if (lookup.kind === "need_bairro") return publish({ key, status: "needBairro" });
        if (lookup.kind === "alarme") return publish({ key, status: "alarm" });
        const value = lookup.units;
        const cards = buildCards(value, agora);
        publish({ key, status: "ok", units: value, cards, agora, source, queues: {}, queuesLoaded: false });
        const queues = await loadQueues(cards, servico, urgencia);
        if (cancelled) return;
        setSettled((prev) =>
          prev?.key === key && prev.status === "ok" ? { ...prev, queues, queuesLoaded: true } : prev,
        );
      })
      .catch(() => publish({ key, status: "error" }));
    return () => {
      cancelled = true;
    };
  }, [servico, urgencia, origem, key]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const data: ResultData = settled && settled.key === key ? settled : { status: "loading" };
  return { data, retry };
}
