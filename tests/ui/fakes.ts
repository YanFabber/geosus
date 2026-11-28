import type { StorageLike } from "../../src/lib/ui/flow-store";

export interface FakeCall {
  url: string;
  init: RequestInit | undefined;
}

type Reply = Response | Error;

/** fetch falso: devolve respostas enfileiradas em ordem e registra as chamadas. */
export class FakeFetch {
  readonly calls: FakeCall[] = [];
  private readonly replies: Reply[] = [];

  replyJson(status: number, body: unknown): this {
    this.replies.push(
      new Response(JSON.stringify(body), {
        status,
        headers: { "content-type": "application/json" },
      }),
    );
    return this;
  }

  replyHtml(status: number): this {
    this.replies.push(
      new Response("<html></html>", { status, headers: { "content-type": "text/html" } }),
    );
    return this;
  }

  replyBrokenJson(status: number): this {
    this.replies.push(
      new Response("{nao-e-json", { status, headers: { "content-type": "application/json" } }),
    );
    return this;
  }

  replyError(error: Error): this {
    this.replies.push(error);
    return this;
  }

  readonly fetch: typeof fetch = async (input, init) => {
    this.calls.push({ url: String(input), init });
    const reply = this.replies.shift();
    if (!reply) throw new Error(`FakeFetch sem resposta para ${String(input)}`);
    if (reply instanceof Error) throw reply;
    return reply;
  };
}

/** Storage em memória; `failOnWrite` simula Safari em aba privada. */
export class FakeStorage implements StorageLike {
  private readonly items = new Map<string, string>();

  constructor(private readonly options: { failOnWrite?: boolean; failOnRead?: boolean } = {}) {}

  getItem(key: string): string | null {
    if (this.options.failOnRead) throw new Error("leitura bloqueada");
    return this.items.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.options.failOnWrite) throw new Error("QuotaExceededError");
    this.items.set(key, value);
  }

  removeItem(key: string): void {
    this.items.delete(key);
  }
}
