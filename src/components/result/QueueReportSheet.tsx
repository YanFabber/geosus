"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { OptionButton } from "@/components/base/OptionButton";
import { postQueueReport } from "@/lib/ui/api-client";
import type { TempoNaUnidade } from "@/lib/ui/backend-types";
import type { NivelFila, QueueReportOutcome, ServicoFila } from "@/lib/ui/contracts";
import { getDeviceId, makeRandomId } from "@/lib/ui/device-id";
import { QUEUE_TIME_OPTIONS, queueLevelLabel } from "@/lib/ui/queue-display";
import { BottomSheet } from "./BottomSheet";

interface QueueReportSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unitId: string;
  unitName: string;
  servico: ServicoFila;
}

const LEVELS: NivelFila[] = ["curta", "media", "longa"];

// "Agora não" e "Pular" não são respostas. Com o mesmo desenho das opções, quem só quer sair pode tocar
// numa resposta por engano (achado da avaliação cega de UX de 28/11/2026). Por isso são botões de texto.
const NOT_AN_ANSWER_BUTTON =
  "flex min-h-12 w-full items-center justify-center text-base font-semibold text-brand underline underline-offset-4 disabled:opacity-60";

const LEVEL_DESCRIPTION = "Sua resposta é anônima e ajuda quem vem depois.";
const TIME_TITLE = "Quanto tempo levou até ser atendido?";
const TIME_DESCRIPTION = "Resposta opcional. Se não souber, toque em Pular.";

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
 * Relato de movimento em dois passos: como estava a unidade e, opcional, quanto tempo levou até o
 * atendimento. Nada é enviado no 1º passo: os dois vão juntos num único POST. Só é oferecido depois
 * de a pessoa confirmar que foi atendida (docs/pesquisa-movimento-p2p.md, seção 4.2): é o dado de quem esteve lá.
 */
export function QueueReportSheet({ open, onOpenChange, unitId, unitName, servico }: QueueReportSheetProps) {
  const [nivel, setNivel] = useState<NivelFila | null>(null);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [wasOpen, setWasOpen] = useState(open);

  // Reabrir a folha volta ao 1º passo. O ajuste é feito ao abrir, durante o render, e não ao fechar:
  // assim o conteúdo não troca no meio da animação de saída.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setNivel(null);
      setMessage(null);
    }
  }

  async function send(chosen: NivelFila, tempoNaUnidade: TempoNaUnidade | null): Promise<void> {
    setSending(true);
    setMessage(null);
    const deviceId = getDeviceId(deviceStorage(), () => makeRandomId(crypto));
    const outcome = await postQueueReport({ unitId, servico, nivel: chosen, tempoNaUnidade, deviceId });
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
      title={nivel ? TIME_TITLE : `Como estava o movimento em ${unitName}?`}
      description={nivel ? TIME_DESCRIPTION : LEVEL_DESCRIPTION}
    >
      {nivel ? (
        <TimeStep sending={sending} onAnswer={(tempo) => void send(nivel, tempo)} />
      ) : (
        <LevelStep onPick={setNivel} onDismiss={() => onOpenChange(false)} />
      )}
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

function LevelStep({ onPick, onDismiss }: { onPick: (nivel: NivelFila) => void; onDismiss: () => void }) {
  return (
    <div className="space-y-3">
      {LEVELS.map((nivel) => (
        <OptionButton key={nivel} label={queueLevelLabel(nivel)} onSelect={() => onPick(nivel)} />
      ))}
      <button type="button" onClick={onDismiss} className={NOT_AN_ANSWER_BUTTON}>
        Agora não
      </button>
    </div>
  );
}

interface TimeStepProps {
  sending: boolean;
  onAnswer: (tempo: TempoNaUnidade | null) => void;
}

function TimeStep({ sending, onAnswer }: TimeStepProps) {
  const groupRef = useRef<HTMLDivElement>(null);

  // O botão tocado no 1º passo sai da tela; sem isto o foco cai fora da folha (WCAG 2.4.3).
  useEffect(() => groupRef.current?.focus(), []);

  return (
    <div
      ref={groupRef}
      tabIndex={-1}
      role="group"
      aria-label={TIME_TITLE}
      aria-busy={sending || undefined}
      className="space-y-3 outline-none"
    >
      {QUEUE_TIME_OPTIONS.map((option) => (
        <OptionButton
          key={option.value}
          label={option.label}
          disabled={sending}
          onSelect={() => onAnswer(option.value)}
        />
      ))}
      <button type="button" disabled={sending} onClick={() => onAnswer(null)} className={NOT_AN_ANSWER_BUTTON}>
        Pular
      </button>
    </div>
  );
}
