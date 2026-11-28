"use client";

import { useEffect, useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { LoadingState } from "@/components/base/LoadingState";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import { postSummary } from "@/lib/ui/api-client";
import type { SummaryRequest } from "@/lib/ui/contracts";
import { copyText, shareText } from "@/lib/ui/share";
import { buildLocalSummary } from "@/lib/ui/summary-fallback";
import { BottomSheet } from "./BottomSheet";

interface SummarySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: SummaryRequest;
}

interface SummaryText {
  text: string;
  local: boolean;
}

const LOCAL_NOTE =
  "Não conseguimos gerar o resumo pela internet. Este foi montado com o que você contou.";

export function SummarySheet({ open, onOpenChange, request }: SummarySheetProps) {
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Mostre este resumo na recepção">
      <SummaryBody request={request} />
    </BottomSheet>
  );
}

// Monta só com a folha aberta (o Popup desmonta ao fechar): cada abertura busca o resumo de novo.
function SummaryBody({ request }: { request: SummaryRequest }) {
  const [summary, setSummary] = useState<SummaryText | null>(null);

  useEffect(() => {
    let cancelled = false;
    postSummary(request).then(({ value, source }) => {
      if (cancelled) return;
      // Sem resposta da API usamos o template local (mock é só texto mínimo de desenvolvimento).
      const fromApi = source === "api";
      const text = fromApi ? value.resumo : buildLocalSummary(request).resumo;
      setSummary({ text, local: source === "fallback_seguro" });
    });
    return () => {
      cancelled = true;
    };
  }, [request]);

  if (!summary) return <LoadingState message="Montando o resumo…" />;
  return <SummaryContent summary={summary} />;
}

function SummaryContent({ summary }: { summary: SummaryText }) {
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function onCopy(): Promise<void> {
    const outcome = await copyText(summary.text, navigator.clipboard);
    if (outcome === "ok") setCopied(true);
    else toast.error("Não conseguimos copiar. Selecione o texto e copie.");
  }

  async function onShare(): Promise<void> {
    const outcome = await shareText(summary.text, navigator);
    if (outcome === "erro") toast.error("Não conseguimos compartilhar agora.");
  }

  return (
    <div className="space-y-4">
      <pre className="rounded-xl bg-surface p-4 font-sans text-xl leading-snug whitespace-pre-wrap text-ink">
        {summary.text}
      </pre>
      <p className="text-small text-meta">Não é diagnóstico.</p>
      {summary.local ? <p className="text-small font-medium text-warn">{LOCAL_NOTE}</p> : null}
      <PrimaryButton onClick={() => void onCopy()}>
        <Copy aria-hidden="true" className="size-5" />
        {copied ? "Copiado" : "Copiar"}
      </PrimaryButton>
      <p role="status" aria-live="polite" className="sr-only">
        {copied ? "Resumo copiado" : ""}
      </p>
      {canShare ? (
        <button
          type="button"
          onClick={() => void onShare()}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-line bg-white px-4 text-lg font-semibold text-ink"
        >
          <Share2 aria-hidden="true" className="size-5" />
          Compartilhar
        </button>
      ) : null}
    </div>
  );
}
