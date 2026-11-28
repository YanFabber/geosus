import { describe, expect, it } from "vitest";
import { copyText, shareText } from "../../src/lib/ui/share";

class FakeClipboard {
  written: string[] = [];
  constructor(private readonly failWith?: Error) {}
  async writeText(text: string): Promise<void> {
    if (this.failWith) throw this.failWith;
    this.written.push(text);
  }
}

class FakeNavigator {
  shared: string[] = [];
  constructor(private readonly failWith?: Error) {}
  async share(data: { text: string }): Promise<void> {
    if (this.failWith) throw this.failWith;
    this.shared.push(data.text);
  }
}

describe("copyText", () => {
  it("copia e devolve ok", async () => {
    const clipboard = new FakeClipboard();
    expect(await copyText("resumo", clipboard)).toBe("ok");
    expect(clipboard.written).toEqual(["resumo"]);
  });

  it("devolve indisponivel sem clipboard", async () => {
    expect(await copyText("resumo", undefined)).toBe("indisponivel");
    expect(await copyText("resumo", {})).toBe("indisponivel");
  });

  it("devolve erro quando a permissão é negada", async () => {
    const denied = new FakeClipboard(new Error("NotAllowedError"));
    expect(await copyText("resumo", denied)).toBe("erro");
  });
});

describe("shareText", () => {
  it("compartilha e devolve ok", async () => {
    const nav = new FakeNavigator();
    expect(await shareText("resumo", nav)).toBe("ok");
    expect(nav.shared).toEqual(["resumo"]);
  });

  it("devolve indisponivel sem navigator.share", async () => {
    expect(await shareText("resumo", {})).toBe("indisponivel");
  });

  it("trata cancelamento do usuário como ok", async () => {
    const abort = new Error("cancelado");
    abort.name = "AbortError";
    expect(await shareText("resumo", new FakeNavigator(abort))).toBe("ok");
  });

  it("devolve erro para outra falha", async () => {
    expect(await shareText("resumo", new FakeNavigator(new Error("boom")))).toBe("erro");
  });
});
