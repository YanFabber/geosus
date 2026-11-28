"use client";

import { useState } from "react";
import { ClipboardList, RotateCcw } from "lucide-react";
import type { SummaryRequest } from "@/lib/ui/contracts";
import { SummarySheet } from "./SummarySheet";

interface ResultActionsProps {
  summaryRequest: SummaryRequest;
  onRestart: () => void;
}

const SECONDARY =
  "flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-line bg-white px-4 text-lg font-semibold text-ink";

export function ResultActions({ summaryRequest, onRestart }: ResultActionsProps) {
  const [summaryOpen, setSummaryOpen] = useState(false);

  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setSummaryOpen(true)} className={SECONDARY}>
        <ClipboardList aria-hidden="true" className="size-5" />
        Resumo para a recepção
      </button>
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
