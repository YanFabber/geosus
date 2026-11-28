"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  type SpeechErrorKind,
  type SpeechScope,
  type SpeechSession,
  findSpeechCtor,
  startListening,
} from "@/lib/ui/speech";

interface MicButtonProps {
  onTranscript: (text: string, isFinal: boolean) => void;
  onStart?: () => void;
  onUnavailable?: () => void;
  /** "icon": botão redondo de 48px para a barra de mensagem do chat. */
  variant?: "full" | "icon";
  disabled?: boolean;
}

const ERROR_TEXT = "Não conseguimos ouvir. Escreva no campo acima.";

function subscribeNever(): () => void {
  return () => {};
}

function browserSupportsSpeech(): boolean {
  return findSpeechCtor(window as unknown as SpeechScope) !== null;
}

/** true/false no cliente; null no servidor e na hidratação (evita erro de hidratação). */
export function useSpeechSupport(): boolean | null {
  return useSyncExternalStore<boolean | null>(subscribeNever, browserSupportsSpeech, () => null);
}

function describeError(kind: SpeechErrorKind): string | null {
  // "sem_fala" é silêncio: não é falha, a pessoa só não falou.
  return kind === "sem_fala" ? null : ERROR_TEXT;
}

/** Botão "Falar" (Web Speech pt-BR). Some se o navegador não suporta. */
export function MicButton({ onTranscript, onStart, onUnavailable, variant = "full", disabled }: MicButtonProps) {
  const supported = useSpeechSupport();
  const sessionRef = useRef<SpeechSession | null>(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (supported === false) onUnavailable?.();
  }, [supported, onUnavailable]);

  useEffect(() => () => sessionRef.current?.stop(), []);

  if (!supported) return null;

  function toggle() {
    if (listening) {
      sessionRef.current?.stop();
      return;
    }
    const Ctor = findSpeechCtor(window as unknown as SpeechScope);
    if (!Ctor) return;
    setError(null);
    setListening(true);
    onStart?.();
    sessionRef.current = startListening(Ctor, {
      onTranscript,
      onError: (kind) => setError(describeError(kind)),
      onEnd: () => setListening(false),
    });
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={disabled}
        aria-label={listening ? "Parar de ouvir" : "Falar"}
        aria-pressed={listening}
        title={error ?? undefined}
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-brand disabled:opacity-60",
          listening ? "animate-pulse bg-brand text-brand-fg" : "bg-white text-brand",
        )}
      >
        {listening ? <Square aria-hidden="true" className="size-5" /> : <Mic aria-hidden="true" className="size-5" />}
      </button>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        className={cn(
          "flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-brand px-4 text-lg font-semibold",
          listening ? "bg-brand text-brand-fg" : "bg-white text-brand",
        )}
      >
        {listening ? <Square aria-hidden="true" className="size-5" /> : <Mic aria-hidden="true" className="size-5" />}
        {listening ? "Ouvindo… toque para parar" : "Falar"}
      </button>
      <p role="status" aria-live="polite" className={error ? "mt-2 text-small text-warn" : "sr-only"}>
        {error ?? (listening ? "Ouvindo" : "")}
      </p>
    </div>
  );
}
