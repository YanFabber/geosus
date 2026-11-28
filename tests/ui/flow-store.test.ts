import { beforeEach, describe, expect, it } from "vitest";
import { clearFlow, parseFlow, readFlow, writeFlow } from "../../src/lib/ui/flow-store";
import { FakeStorage } from "./fakes";

describe("flow-store", () => {
  beforeEach(() => {
    clearFlow(new FakeStorage());
  });

  it("devolve null quando não há estado", () => {
    expect(readFlow(new FakeStorage())).toBeNull();
  });

  it("grava e mescla parcialmente o estado", () => {
    const storage = new FakeStorage();
    writeFlow(storage, { relato: "dor de garganta" });
    writeFlow(storage, { turnos: [{ pergunta: "Febre?", resposta: "Não" }] });
    const flow = readFlow(storage);
    expect(flow?.relato).toBe("dor de garganta");
    expect(flow?.turnos).toHaveLength(1);
    expect(flow?.resultado).toBeNull();
  });

  it("clearFlow apaga o estado", () => {
    const storage = new FakeStorage();
    writeFlow(storage, { relato: "tosse" });
    clearFlow(storage);
    expect(readFlow(storage)).toBeNull();
  });

  it("mantém o estado em memória quando o storage recusa escrita (Safari privado)", () => {
    const blocked = new FakeStorage({ failOnWrite: true, failOnRead: true });
    writeFlow(blocked, { relato: "febre" });
    expect(readFlow(blocked)?.relato).toBe("febre");
  });

  it("ignora JSON inválido ou fora do formato", () => {
    expect(parseFlow("{quebrado")).toBeNull();
    expect(parseFlow("[1,2]")).toBeNull();
    expect(parseFlow("null")).toBeNull();
    expect(parseFlow(null)).toBeNull();
  });
});
