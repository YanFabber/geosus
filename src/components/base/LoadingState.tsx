"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  message: string;
  slowMessage?: string;
  slowAfterMs?: number;
}

/** Spinner + mensagem; troca para `slowMessage` depois de `slowAfterMs` (padrão 6 s). */
export function LoadingState({ message, slowMessage, slowAfterMs = 6000 }: LoadingStateProps) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!slowMessage) return;
    const timer = setTimeout(() => setSlow(true), slowAfterMs);
    return () => clearTimeout(timer);
  }, [slowMessage, slowAfterMs]);

  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 py-8 text-lg text-ink">
      <Loader2 aria-hidden="true" className="size-6 shrink-0 animate-spin text-brand" />
      <span>{slow && slowMessage ? slowMessage : message}</span>
    </div>
  );
}
