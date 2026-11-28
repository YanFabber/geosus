"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { DemoBanner } from "@/components/base/DemoBanner";
import { DecisionFooter } from "@/components/base/DecisionFooter";
import { LoadingState } from "@/components/base/LoadingState";
import { OptionButton } from "@/components/base/OptionButton";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import { useFocusHeading } from "@/components/base/useFocusHeading";
import { postTriage } from "@/lib/ui/api-client";
import type { FlowState, TriagePergunta } from "@/lib/ui/contracts";
import { sessionFlowStorage, useClientReady, useFlowState, writeFlow } from "@/lib/ui/flow-store";
import { withUnsureOption } from "@/lib/ui/options";
import { evaluateTriage, isMockStep } from "@/lib/ui/triage-flow";

const MAX_QUESTIONS = 3;
const MAX_ANSWER_CHARS = 300;

const LOADING = {
  message: "Pensando na melhor orientação…",
  slowMessage: "Está demorando um pouco. Aguarde mais alguns segundos.",
} as const;

// Sem pergunta salva (acesso direto, refresh depois do fim) a tela manda para onde faz sentido.
function fallbackRoute(flow: FlowState | null): "/" | "/resultado" | "/alarme" {
  if (flow?.alarme) return "/alarme";
  if (flow?.resultado) return "/resultado";
  return "/";
}

/** Pergunta atual da orientação, com "Não tenho certeza" e resposta livre. */
export function TriageQuestion() {
  const router = useRouter();
  const ready = useClientReady();
  const flow = useFlowState();
  const pergunta = flow?.pergunta ?? null;
  const lost = ready && !pergunta;

  useEffect(() => {
    if (lost) router.replace(fallbackRoute(flow));
  }, [lost, flow, router]);

  if (!flow || !pergunta) return <LoadingState {...LOADING} />;
  // key: cada pergunta nova começa com estado limpo (selecionado, resposta livre).
  return <QuestionView key={flow.turnos.length} flow={flow} pergunta={pergunta} />;
}

interface QuestionViewProps {
  flow: FlowState;
  pergunta: TriagePergunta;
}

function QuestionView({ flow, pergunta }: QuestionViewProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [freeText, setFreeText] = useState(false);
  const headingRef = useFocusHeading<HTMLHeadingElement>();
  const number = Math.min(flow.turnos.length + 1, MAX_QUESTIONS);

  async function answer(resposta: string) {
    setSelected(resposta);
    setSending(true);
    const turnos = [...flow.turnos, { pergunta: pergunta.pergunta, resposta }];
    const outcome = await evaluateTriage({ relato: flow.relato, turnos }, postTriage);
    writeFlow(sessionFlowStorage(), outcome.patch);
    if (outcome.route === "/triagem") setSending(false);
    else router.push(outcome.route);
  }

  return (
    <div>
      {isMockStep(flow) ? (
        <div className="-mx-4 -mt-3 mb-3">
          <DemoBanner kind="mock" />
        </div>
      ) : null}
      <p className="text-small font-medium text-meta">Pergunta {number} de até {MAX_QUESTIONS}</p>
      <h1 ref={headingRef} tabIndex={-1} className="mb-6 mt-2 text-2xl font-semibold text-ink outline-none">{pergunta.pergunta}</h1>
      <div className="space-y-3">
        {withUnsureOption(pergunta.opcoes).map((label) => (
          <OptionButton
            key={label}
            label={label}
            selected={selected === label}
            disabled={sending}
            onSelect={() => answer(label)}
          />
        ))}
      </div>
      {freeText ? (
        <FreeAnswer disabled={sending} onSubmit={answer} />
      ) : (
        <button
          type="button"
          onClick={() => setFreeText(true)}
          disabled={sending}
          className="mt-4 min-h-12 text-base font-semibold text-brand underline underline-offset-4 disabled:opacity-60"
        >
          Responder com minhas palavras
        </button>
      )}
      {sending ? <LoadingState {...LOADING} /> : null}
      <DecisionFooter />
    </div>
  );
}

function FreeAnswer({ disabled, onSubmit }: { disabled: boolean; onSubmit: (text: string) => void }) {
  const fieldId = useId();
  const [text, setText] = useState("");
  const canSend = text.trim().length > 0;

  return (
    <form
      className="mt-4 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) onSubmit(text.trim());
      }}
    >
      <label htmlFor={fieldId} className="block text-lg font-medium text-ink">
        Sua resposta
      </label>
      <textarea
        id={fieldId}
        value={text}
        rows={3}
        maxLength={MAX_ANSWER_CHARS}
        autoFocus
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        className="min-h-24 w-full rounded-xl border-[1.5px] border-line bg-white p-3 text-lg text-ink"
      />
      <PrimaryButton type="submit" disabled={!canSend || disabled}>
        Enviar resposta
      </PrimaryButton>
    </form>
  );
}
