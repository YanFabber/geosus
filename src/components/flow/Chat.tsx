"use client";

import { MAX_PERGUNTAS } from "@/lib/triage/schema";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Phone, RotateCcw, SendHorizontal } from "lucide-react";
import { BottomTabs } from "@/components/base/BottomTabs";
import { BrandMark } from "@/components/base/BrandMark";
import { DemoBanner } from "@/components/base/DemoBanner";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import { postTriage } from "@/lib/ui/api-client";
import type { FlowState, Origem, TriageRequest, TriageResultado } from "@/lib/ui/contracts";
import { clearFlow, sessionFlowStorage, useClientReady, useFlowState, writeFlow } from "@/lib/ui/flow-store";
import { withUnsureOption } from "@/lib/ui/options";
import { DECISION_FOOTER, resultTitle } from "@/lib/ui/result-copy";
import { startRelato, SYMPTOM_EXAMPLES } from "@/lib/ui/symptom-examples";
import { evaluateTriage, isMockStep } from "@/lib/ui/triage-flow";
import { cn } from "@/lib/utils";
import { LocationPicker } from "./LocationPicker";
import { MicButton } from "./MicButton";

const MIN_CHARS = 3;
const MAX_RELATO = 1000;
const MAX_ANSWER = 300;

/** Conversa única: relato, até 10 perguntas, local e orientação. O histórico vem do flow-store. */
export function Chat() {
  const router = useRouter();
  const ready = useClientReady();
  const flow = useFlowState();
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [tooShort, setTooShort] = useState(false);
  const dictationBase = useRef("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const relato = flow?.relato ?? "";
  const turnos = flow?.turnos ?? [];
  const pergunta = flow?.pergunta ?? null;
  const resultado = flow?.resultado ?? null;
  const started = relato.length > 0;
  const sending = pending !== null;
  const limit = started ? MAX_ANSWER : MAX_RELATO;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [turnos.length, pending, pergunta, resultado, flow?.origem]);

  async function send(text: string) {
    const clean = text.trim();
    if (sending || resultado) return;
    if (clean.length < (started ? 1 : MIN_CHARS)) {
      setTooShort(true);
      return;
    }
    setTooShort(false);
    setDraft("");
    setPending(clean);
    const req: TriageRequest = pergunta
      ? { relato, turnos: [...turnos, { pergunta: pergunta.pergunta, resposta: clean }] }
      : { relato: clean, turnos: [] };
    const outcome = await evaluateTriage(req, postTriage);
    writeFlow(sessionFlowStorage(), outcome.patch);
    setPending(null);
    if (outcome.route === "/alarme") router.push("/alarme");
  }

  function restart() {
    clearFlow(sessionFlowStorage());
    setDraft("");
    setTooShort(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(draft);
  }

  return (
    <>
      {isMockStep(flow) ? <DemoBanner kind="mock" /> : null}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-[420px] flex-col justify-end gap-3 px-4 py-4">
          <h1 className="sr-only">Conversa com o GeoSUS</h1>
          <BotBubble>Olá! Sou o assistente do GeoSUS. Conte o que você está sentindo e eu indico para onde ir.</BotBubble>

          {ready && !started && !sending ? (
            <div className="ml-10 space-y-2">
              <p className="text-small text-meta">Ou comece por um exemplo:</p>
              <div className="flex flex-wrap gap-2">
                {SYMPTOM_EXAMPLES.map((exemplo) => (
                  <QuickReply
                    key={exemplo.label}
                    label={exemplo.label}
                    onSelect={() => {
                      setDraft((atual) => startRelato(atual, exemplo));
                      inputRef.current?.focus();
                    }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {started ? <UserBubble>{relato}</UserBubble> : null}
          {turnos.map((turno, i) => (
            <div key={i} className="contents">
              <BotBubble>{turno.pergunta}</BotBubble>
              <UserBubble>{turno.resposta}</UserBubble>
            </div>
          ))}

          {pergunta && !sending ? (
            <>
              <BotBubble meta={`Pergunta ${Math.min(turnos.length + 1, MAX_PERGUNTAS)} de até ${MAX_PERGUNTAS}`}>{pergunta.pergunta}</BotBubble>
              <div className="ml-10 flex flex-wrap gap-2">
                {withUnsureOption(pergunta.opcoes).map((label) => (
                  <QuickReply key={label} label={label} onSelect={() => send(label)} />
                ))}
              </div>
            </>
          ) : null}

          {sending ? (
            <>
              {pergunta ? <BotBubble>{pergunta.pergunta}</BotBubble> : null}
              <UserBubble>{pending}</UserBubble>
              <Typing />
            </>
          ) : null}

          {resultado && flow && !sending ? <ResultStep flow={flow} resultado={resultado} /> : null}

          {started && !sending ? (
            <button
              type="button"
              onClick={restart}
              className="mx-auto flex min-h-12 items-center gap-2 px-3 text-base font-semibold text-brand underline underline-offset-4"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Começar de novo
            </button>
          ) : null}
          <div ref={endRef} />
        </div>
      </main>

      <div
        className="border-t border-divider bg-card"
      >
        <div className="mx-auto w-full max-w-[420px] px-4 pt-2">
          {resultado ? null : (
            <form onSubmit={submit} className="flex items-end gap-2" noValidate>
              <label htmlFor="chat-mensagem" className="sr-only">
                {started ? "Sua resposta" : "O que você está sentindo?"}
              </label>
              <textarea
                id="chat-mensagem"
                ref={inputRef}
                value={draft}
                rows={1}
                maxLength={limit}
                disabled={sending}
                placeholder={started ? "Responda com suas palavras" : "Escreva o que está sentindo"}
                aria-invalid={tooShort || undefined}
                aria-describedby={tooShort ? "chat-erro" : undefined}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setTooShort(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send(draft);
                  }
                }}
                className="max-h-32 min-h-12 flex-1 resize-none rounded-3xl border-[1.5px] border-line bg-card px-4 py-2.5 text-lg text-ink [field-sizing:content] placeholder:text-meta"
              />
              <MicButton
                variant="icon"
                disabled={sending}
                onStart={() => {
                  dictationBase.current = draft.trim();
                }}
                onTranscript={(text) => {
                  const base = dictationBase.current;
                  setDraft((base ? `${base} ${text}` : text).slice(0, limit));
                  setTooShort(false);
                }}
              />
              <button
                type="submit"
                disabled={sending || draft.trim().length === 0}
                aria-label="Enviar"
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-brand-fg disabled:opacity-50"
              >
                <SendHorizontal aria-hidden="true" className="size-5" />
              </button>
            </form>
          )}
          {tooShort ? (
            <p id="chat-erro" role="alert" className="mt-1 text-small font-medium text-warn">
              Escreva um pouco mais sobre o que está sentindo.
            </p>
          ) : null}
          <p className="flex items-center justify-between gap-3 pt-1 text-small text-meta">
            <span>{DECISION_FOOTER}</span>
            <a
              href="tel:192"
              className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-full bg-alarm px-4 text-base font-semibold text-alarm-fg"
            >
              <Phone aria-hidden="true" className="size-4" />
              Ligar 192
            </a>
          </p>
        </div>
        <BottomTabs active="chat" />
      </div>
    </>
  );
}

function ResultStep({ flow, resultado }: { flow: FlowState; resultado: TriageResultado }) {
  const title = resultTitle(resultado.servico);

  function changeOrigem(origem: Origem) {
    writeFlow(sessionFlowStorage(), { origem });
  }

  return (
    <>
      <BotBubble>
        <strong className="block font-semibold">{title.titulo}</strong>
        {resultado.justificativa}
      </BotBubble>
      <div className="ml-10 space-y-3 rounded-2xl border border-divider bg-card p-4 shadow-sm">
        <LocationPicker value={flow.origem} onChange={changeOrigem} variant="full" />
        {flow.origem ? (
          <>
            <PrimaryButton asLink={{ href: "/resultado" }}>
              Ver unidade e mapa
              <ArrowRight aria-hidden="true" className="size-5" />
            </PrimaryButton>
          </>
        ) : null}
      </div>
    </>
  );
}

function BotBubble({ children, meta }: { children: ReactNode; meta?: string }) {
  return (
    <div className="flex items-end gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-divider bg-card"
      >
        <BrandMark size={20} />
      </span>
      <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-divider bg-card px-4 py-2.5 shadow-sm">
        {meta ? <p className="text-small font-medium text-meta">{meta}</p> : null}
        <p className="text-lg text-ink">
          <span className="sr-only">GeoSUS: </span>
          {children}
        </p>
      </div>
    </div>
  );
}

function UserBubble({ children }: { children: ReactNode }) {
  return (
    <p className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-lg text-brand-fg motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1">
      <span className="sr-only">Você: </span>
      {children}
    </p>
  );
}

function QuickReply({ label, onSelect }: { label: string; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "min-h-12 rounded-full border-[1.5px] border-brand bg-card px-4 py-2 text-left text-base font-semibold text-brand",
        "active:bg-brand active:text-brand-fg",
      )}
    >
      {label}
    </button>
  );
}

function Typing() {
  return (
    <div className="flex items-end gap-2" role="status">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-divider bg-card"
      >
        <BrandMark size={20} />
      </span>
      <div className="flex gap-1 rounded-2xl rounded-bl-md border border-divider bg-card px-4 py-4 shadow-sm">
        <span className="sr-only">Pensando na melhor orientação…</span>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            aria-hidden="true"
            className="size-2 rounded-full bg-meta motion-safe:animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
