// Interface fina sobre Web Speech API. Tipos locais porque lib.dom do TS não traz
// SpeechRecognition. Chrome/Android e Safari expõem `webkitSpeechRecognition`.
export type SpeechErrorKind = "negado" | "sem_fala" | "outro";

interface AlternativeLike {
  transcript: string;
}

interface ResultLike {
  isFinal: boolean;
  [index: number]: AlternativeLike;
}

export interface SpeechEventLike {
  results: { length: number; [index: number]: ResultLike };
}

export interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

export type RecognitionCtor = new () => RecognitionLike;

export interface SpeechScope {
  SpeechRecognition?: RecognitionCtor;
  webkitSpeechRecognition?: RecognitionCtor;
}

export interface SpeechCallbacks {
  onTranscript: (text: string, isFinal: boolean) => void;
  onError: (kind: SpeechErrorKind) => void;
  onEnd: () => void;
}

export interface SpeechSession {
  stop: () => void;
}

/** Devolve o construtor disponível ou null (Firefox, navegadores sem suporte). */
export function findSpeechCtor(scope: SpeechScope): RecognitionCtor | null {
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export function mapSpeechError(code: string): SpeechErrorKind {
  if (code === "not-allowed" || code === "service-not-allowed") return "negado";
  if (code === "no-speech" || code === "aborted") return "sem_fala";
  return "outro";
}

/** Junta todos os trechos reconhecidos; `isFinal` só quando todos estão finalizados. */
export function collectTranscript(event: SpeechEventLike): { text: string; isFinal: boolean } {
  const parts: string[] = [];
  let isFinal = event.results.length > 0;
  for (let i = 0; i < event.results.length; i++) {
    parts.push(event.results[i][0]?.transcript ?? "");
    if (!event.results[i].isFinal) isFinal = false;
  }
  return { text: parts.join(" ").replace(/\s+/g, " ").trim(), isFinal };
}

/** Inicia o reconhecimento em pt-BR. Ex.: `startListening(ctor, { onTranscript, onError, onEnd })` */
export function startListening(Ctor: RecognitionCtor, callbacks: SpeechCallbacks): SpeechSession {
  const recognition = new Ctor();
  recognition.lang = "pt-BR";
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.onresult = (event) => {
    const { text, isFinal } = collectTranscript(event);
    callbacks.onTranscript(text, isFinal);
  };
  recognition.onerror = (event) => callbacks.onError(mapSpeechError(event.error));
  recognition.onend = () => callbacks.onEnd();
  try {
    recognition.start();
  } catch {
    callbacks.onError("outro");
    callbacks.onEnd();
  }
  return { stop: () => recognition.stop() };
}
