"use client";

import { type FormEvent, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { DecisionFooter } from "@/components/base/DecisionFooter";
import { LoadingState } from "@/components/base/LoadingState";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import { postTriage } from "@/lib/ui/api-client";
import type { Origem } from "@/lib/ui/contracts";
import { sessionFlowStorage, useClientReady, useFlowState, writeFlow } from "@/lib/ui/flow-store";
import { SYMPTOM_EXAMPLES, type SymptomExample, startRelato } from "@/lib/ui/symptom-examples";
import { evaluateTriage } from "@/lib/ui/triage-flow";
import { LocationPicker } from "./LocationPicker";
import { MicButton, useSpeechSupport } from "./MicButton";

const MIN_CHARS = 3;
const MAX_CHARS = 1000;
const COUNTER_FROM = 900;

/** Formulário do relato. Só monta depois da hidratação, para pré-preencher com o estado salvo. */
export function RelatoForm() {
  const ready = useClientReady();
  const flow = useFlowState();
  if (!ready) return null;
  return (
    <RelatoFields initial={flow?.relato ?? ""} initialOrigem={flow?.origem ?? null} flowCleared={flow === null} />
  );
}

interface RelatoFieldsProps {
  initial: string;
  initialOrigem: Origem | null;
  /** true enquanto não há fluxo salvo: primeira visita ou depois de "Começar de novo". */
  flowCleared: boolean;
}

function RelatoFields({ initial, initialOrigem, flowCleared }: RelatoFieldsProps) {
  const router = useRouter();
  const fieldId = useId();
  const errorId = `${fieldId}-erro`;
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const dictationBase = useRef("");
  const speechSupported = useSpeechSupport();
  const [relato, setRelato] = useState(initial);
  const [tooShort, setTooShort] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const sending = evaluating || navigating;
  const [origem, setOrigem] = useState<Origem | null>(initialOrigem);
  const [wasCleared, setWasCleared] = useState(flowCleared);

  // "Começar de novo" apaga o fluxo, mas esta tela continua montada (escondida) com o relato e o local antigos.
  // Quando o fluxo passa a vazio, o formulário volta ao começo. Ajuste durante o render, sem efeito.
  if (flowCleared !== wasCleared) {
    setWasCleared(flowCleared);
    if (flowCleared) {
      setRelato("");
      setOrigem(null);
      setTooShort(false);
    }
  }

  function changeOrigem(next: Origem) {
    setOrigem(next);
    writeFlow(sessionFlowStorage(), { origem: next });
  }

  function startDictation() {
    dictationBase.current = relato.trim();
  }

  function receiveDictation(text: string) {
    const base = dictationBase.current;
    setRelato((base ? `${base} ${text}` : text).slice(0, MAX_CHARS));
    setTooShort(false);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const text = relato.trim();
    if (text.length < MIN_CHARS) {
      setTooShort(true);
      fieldRef.current?.focus();
      return;
    }
    setEvaluating(true);
    const outcome = await evaluateTriage({ relato: text, turnos: [] }, postTriage);
    writeFlow(sessionFlowStorage(), { ...outcome.patch, origem });
    // Com cacheComponents o Next não desmonta esta tela ao navegar: ela fica escondida com o estado e reaparece
    // igual quando a pessoa volta. Se "carregando" fosse um estado ligado aqui e nunca desligado, o "Continuar"
    // voltava girando para sempre (bug de 28/11/2026). A transição cobre só o tempo da navegação e termina sozinha.
    startNavigation(() => router.push(outcome.route));
    setEvaluating(false);
  }

  return (
    <form onSubmit={submit} className="space-y-2.5" noValidate>
      <div>
        <label htmlFor={fieldId} className="mb-1 block text-lg font-medium text-ink">
          O que você está sentindo?
        </label>
        <textarea
          ref={fieldRef}
          id={fieldId}
          value={relato}
          maxLength={MAX_CHARS}
          rows={3}
          onChange={(e) => {
            setRelato(e.target.value);
            if (tooShort) setTooShort(false);
          }}
          placeholder="Ex.: febre de 39 há 3 dias e dor no corpo"
          aria-invalid={tooShort || undefined}
          aria-describedby={tooShort ? errorId : undefined}
          disabled={sending}
          className="min-h-24 w-full resize-y rounded-xl border-[1.5px] border-line bg-white p-3 text-lg text-ink placeholder:text-meta"
        />
        {tooShort ? (
          <p id={errorId} className="mt-2 flex items-start gap-2 text-small font-medium text-warn">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Escreva um pouco mais sobre o que está sentindo.
          </p>
        ) : null}
        <CharCounter length={relato.length} />
        {relato.trim() === "" && !sending ? (
          <ExampleChips
            onPick={(example) => {
              const next = startRelato(relato, example);
              setRelato(next);
              setTooShort(false);
              // Cursor no fim para a pessoa completar ("há 3 dias…").
              requestAnimationFrame(() => {
                fieldRef.current?.focus();
                fieldRef.current?.setSelectionRange(next.length, next.length);
              });
            }}
          />
        ) : null}
      </div>

      <MicButton onStart={startDictation} onTranscript={receiveDictation} />
      {speechSupported === false ? (
        <p className="text-small text-meta">
          Seu navegador não permite falar aqui. Escreva no campo acima.
        </p>
      ) : null}

      <LocationPicker value={origem} onChange={changeOrigem} variant="compact" />

      <PrimaryButton type="submit" loading={sending}>
        Continuar
      </PrimaryButton>
      {sending ? (
        <LoadingState
          message="Pensando na melhor orientação…"
          slowMessage="Está demorando um pouco. Aguarde mais alguns segundos."
        />
      ) : null}

      <p className="text-small text-meta">Sem cadastro. O que você escreve não fica guardado.</p>
      <DecisionFooter />
    </form>
  );
}

/** Exemplos tocáveis, só com o campo vazio (somem ao escrever e não empurram o "Continuar"). */
function ExampleChips({ onPick }: { onPick: (example: SymptomExample) => void }) {
  return (
    <div className="mt-2.5">
      <p className="mb-1.5 text-small text-meta">Ou toque para começar:</p>
      <ul className="grid grid-cols-2 gap-2">
        {SYMPTOM_EXAMPLES.map((example) => (
          <li key={example.label}>
            <button
              type="button"
              onClick={() => onPick(example)}
              // Fundo suave sem borda: atalho, não ação; não compete com "Falar" e "Continuar". Texto #35623B sobre #EAF5E7: 6,32:1.
              className="min-h-12 w-full rounded-full bg-ok-bg px-3 text-base font-medium text-ok"
            >
              {example.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CharCounter({ length }: { length: number }) {
  if (length < COUNTER_FROM) return null;
  return (
    <p
      className="mt-1 text-right text-small text-meta"
      aria-live={length >= MAX_CHARS ? "polite" : "off"}
    >
      {length >= MAX_CHARS ? "Máximo de 1000 letras." : `${length}/${MAX_CHARS}`}
    </p>
  );
}
