"use client";

import { useState } from "react";
import { ClipboardList, RotateCcw, ThumbsUp } from "lucide-react";
import type { SummaryRequest, TriageResultado } from "@/lib/ui/contracts";
import { shouldShowQueue, toServicoFila } from "@/lib/ui/queue-display";
import { shortUnitName } from "@/lib/ui/result-copy";
import { QueueReportSheet } from "./QueueReportSheet";
import { SummarySheet } from "./SummarySheet";
import type { ResultData } from "./useResultData";

interface ResultActionsProps {
  data: ResultData;
  resultado: TriageResultado;
  summaryRequest: SummaryRequest;
  activeId: string | null;
  onRestart: () => void;
}

const SECONDARY =
  "flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-line bg-white px-4 text-lg font-semibold text-ink";

export function ResultActions({ data, resultado, summaryRequest, activeId, onRestart }: ResultActionsProps) {
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const reportTarget = findReportTarget(data, resultado, activeId);

  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setSummaryOpen(true)} className={SECONDARY}>
        <ClipboardList aria-hidden="true" className="size-5" />
        Resumo para a recepção
      </button>
      {reportTarget ? (
        <>
          <button type="button" onClick={() => setReportOpen(true)} className={SECONDARY}>
            <ThumbsUp aria-hidden="true" className="size-5" />
            Já fui atendido
          </button>
          {data.status === "ok" && data.cards.length > 1 ? (
            <p className="-mt-1 text-center text-small text-meta">Vale para: {reportTarget.name}</p>
          ) : null}
          <QueueReportSheet
            open={reportOpen}
            onOpenChange={setReportOpen}
            unitId={reportTarget.id}
            unitName={reportTarget.name}
            servico={reportTarget.servico}
          />
        </>
      ) : null}
      <button
        type="button"
        onClick={onRestart}
        className="flex min-h-12 w-full items-center justify-center gap-2 text-base font-medium text-brand underline underline-offset-2"
      >
        <RotateCcw aria-hidden="true" className="size-5" />
        Começar de novo
      </button>
      <SummarySheet open={summaryOpen} onOpenChange={setSummaryOpen} request={summaryRequest} />
    </div>
  );
}

// "Já fui atendido" só existe para unidade aberta e caso sem emergência: o relato vem de quem esteve lá.
function findReportTarget(data: ResultData, resultado: TriageResultado, activeId: string | null) {
  if (data.status !== "ok") return null;
  const card = data.cards.find((c) => c.unidade.id === activeId) ?? data.cards[0];
  const allowed = shouldShowQueue({
    abertaAgora: card.abertaAgora,
    urgencia: resultado.urgencia,
    servico: resultado.servico,
  });
  if (!allowed) return null;
  return {
    id: card.unidade.id,
    name: shortUnitName(card.unidade.nome),
    servico: toServicoFila(resultado.servico, card.unidade.perfil),
  };
}
