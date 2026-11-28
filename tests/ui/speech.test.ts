import { describe, expect, it } from "vitest";
import {
  type RecognitionLike,
  type SpeechEventLike,
  collectTranscript,
  findSpeechCtor,
  mapSpeechError,
  startListening,
} from "../../src/lib/ui/speech";

class FakeRecognition implements RecognitionLike {
  static last: FakeRecognition | null = null;
  static failOnStart = false;
  lang = "";
  interimResults = false;
  continuous = true;
  onresult: RecognitionLike["onresult"] = null;
  onerror: RecognitionLike["onerror"] = null;
  onend: RecognitionLike["onend"] = null;
  started = false;
  stopped = false;

  constructor() {
    FakeRecognition.last = this;
  }

  start(): void {
    if (FakeRecognition.failOnStart) throw new Error("já iniciado");
    this.started = true;
  }

  stop(): void {
    this.stopped = true;
  }
}

function eventOf(...parts: Array<[string, boolean]>): SpeechEventLike {
  return {
    results: Object.assign(
      parts.map(([transcript, isFinal]) => Object.assign([{ transcript }], { isFinal })),
      {},
    ),
  };
}

describe("findSpeechCtor", () => {
  it("prefere SpeechRecognition, cai em webkit e devolve null sem suporte", () => {
    expect(findSpeechCtor({ SpeechRecognition: FakeRecognition })).toBe(FakeRecognition);
    expect(findSpeechCtor({ webkitSpeechRecognition: FakeRecognition })).toBe(FakeRecognition);
    expect(findSpeechCtor({})).toBeNull();
  });
});

describe("mapSpeechError", () => {
  it("separa permissão negada, silêncio e o resto", () => {
    expect(mapSpeechError("not-allowed")).toBe("negado");
    expect(mapSpeechError("service-not-allowed")).toBe("negado");
    expect(mapSpeechError("no-speech")).toBe("sem_fala");
    expect(mapSpeechError("network")).toBe("outro");
  });
});

describe("collectTranscript", () => {
  it("junta os trechos e só é final quando todos são finais", () => {
    expect(collectTranscript(eventOf(["tenho febre", true], ["e dor", false]))).toEqual({
      text: "tenho febre e dor",
      isFinal: false,
    });
    expect(collectTranscript(eventOf(["tenho febre", true]))).toEqual({
      text: "tenho febre",
      isFinal: true,
    });
  });
});

describe("startListening", () => {
  it("configura pt-BR com resultado parcial e repassa transcrição, erro e fim", () => {
    const seen: string[] = [];
    const session = startListening(FakeRecognition, {
      onTranscript: (text, isFinal) => seen.push(`${text}|${isFinal}`),
      onError: (kind) => seen.push(`erro:${kind}`),
      onEnd: () => seen.push("fim"),
    });
    const rec = FakeRecognition.last!;
    expect([rec.lang, rec.interimResults, rec.continuous, rec.started]).toEqual(["pt-BR", true, false, true]);
    rec.onresult?.(eventOf(["dor de cabeça", true]));
    rec.onerror?.({ error: "not-allowed" });
    rec.onend?.();
    session.stop();
    expect(seen).toEqual(["dor de cabeça|true", "erro:negado", "fim"]);
    expect(rec.stopped).toBe(true);
  });

  it("avisa erro e fim quando o start lança", () => {
    FakeRecognition.failOnStart = true;
    const seen: string[] = [];
    startListening(FakeRecognition, {
      onTranscript: () => {},
      onError: (kind) => seen.push(kind),
      onEnd: () => seen.push("fim"),
    });
    FakeRecognition.failOnStart = false;
    expect(seen).toEqual(["outro", "fim"]);
  });
});
