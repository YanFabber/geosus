"use client";

import { useState } from "react";
import { toast } from "sonner";
import { OptionButton } from "@/components/base/OptionButton";
import { postQueueReport } from "@/lib/ui/api-client";
import type { NivelFila, QueueReportOutcome, ServicoFila } from "@/lib/ui/contracts";
import { getDeviceId, makeRandomId } from "@/lib/ui/device-id";
import { queueLevelLabel } from "@/lib/ui/queue-display";
import { BottomSheet } from "./BottomSheet";

interface QueueReportSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unitId: string;
  unitName: string;
  servico: ServicoFila;
}

const LEVELS: NivelFila[] = ["curta", "media", "longa"];

const THANKS = "Obrigado. Sua resposta ajuda outras pessoas.";
const LIMIT_MESSAGE = "Você já contou sobre esta unidade há pouco. Obrigado!";
const ERROR_MESSAGE = "Não conseguimos enviar agora. Tente de novo em instantes.";

function deviceStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function messageFor(outcome: Exclude<QueueReportOutcome, "ok">): string {
  return outcome === "limite" ? LIMIT_MESSAGE : ERROR_MESSAGE;
}

/**
 * Relato de movimento. Só é oferecido depois de a pessoa confirmar que foi atendida
 * (docs/pesquisa-movimento-p2p.md, seção 4.2): é o dado de quem esteve lá.
 */
export function QueueReportSheet({ open, onOpenChange, unitId, unitName, servico }: QueueReportSheetProps) {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function send(nivel: NivelFila): Promise<void> {
    setSending(true);
    setMessage(null);
    const deviceId = getDeviceId(deviceStorage(), () => makeRandomId(crypto));
    const outcome = await postQueueReport({ unitId, servico, nivel, deviceId });
    setSending(false);
    if (outcome === "ok") {
      toast.success(THANKS);
      onOpenChange(false);
      return;
    }
    setMessage(messageFor(outcome));
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={`Como estava o movimento em ${unitName}?`}
      description="Sua resposta é anônima e ajuda quem vem depois."
    >
      <div className="space-y-3" aria-busy={sending || undefined}>
        {LEVELS.map((nivel) => (
          <OptionButton key={nivel} label={queueLevelLabel(nivel)} disabled={sending} onSelect={() => void send(nivel)} />
        ))}
        <OptionButton label="Agora não" disabled={sending} onSelect={() => onOpenChange(false)} />
      </div>
      <p
        role="status"
        aria-live="polite"
        className={`min-h-6 text-base font-medium ${message === LIMIT_MESSAGE ? "text-ink" : "text-warn"}`}
      >
        {message}
      </p>
    </BottomSheet>
  );
}
