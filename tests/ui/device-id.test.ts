import { beforeEach, describe, expect, it } from "vitest";
import {
  DEVICE_STORAGE_KEY,
  getDeviceId,
  makeRandomId,
  makeUuidV4,
  resetDeviceIdMemory,
  sha256Hex,
} from "../../src/lib/ui/device-id";

class FakeStorage {
  private readonly items = new Map<string, string>();
  constructor(private readonly blocked = false) {}
  getItem(key: string): string | null {
    if (this.blocked) throw new Error("SecurityError");
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (this.blocked) throw new Error("SecurityError");
    this.items.set(key, value);
  }
}

const ID_A = "11111111-aaaa-bbbb-cccc-222222222222";
const ID_B = "33333333-aaaa-bbbb-cccc-444444444444";

beforeEach(() => resetDeviceIdMemory());

describe("getDeviceId", () => {
  it("cria e guarda um id na primeira vez", () => {
    const storage = new FakeStorage();
    expect(getDeviceId(storage, () => ID_A)).toBe(ID_A);
    expect(storage.getItem(DEVICE_STORAGE_KEY)).toBe(ID_A);
  });

  it("reaproveita o id guardado", () => {
    const storage = new FakeStorage();
    getDeviceId(storage, () => ID_A);
    expect(getDeviceId(storage, () => ID_B)).toBe(ID_A);
  });

  it("troca um valor guardado fora do formato esperado", () => {
    const storage = new FakeStorage();
    storage.setItem(DEVICE_STORAGE_KEY, "x");
    expect(getDeviceId(storage, () => ID_A)).toBe(ID_A);
  });

  it("com storage bloqueado, mantém o mesmo id até recarregar", () => {
    const blocked = new FakeStorage(true);
    expect(getDeviceId(blocked, () => ID_A)).toBe(ID_A);
    expect(getDeviceId(blocked, () => ID_B)).toBe(ID_A);
  });

  it("sem storage, ainda devolve um id", () => {
    expect(getDeviceId(undefined, () => ID_A)).toBe(ID_A);
  });
});

describe("sha256Hex", () => {
  it("devolve 64 hex minúsculos (vetor conhecido de 'abc')", async () => {
    const hash = await sha256Hex("abc", globalThis.crypto.subtle);
    expect(hash).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});

describe("makeUuidV4", () => {
  it("tem versão 4 e variante RFC 4122", () => {
    const zeros = { getRandomValues: <T extends ArrayBufferView | null>(a: T): T => a };
    const uuid = makeUuidV4(zeros);
    expect(uuid).toBe("00000000-0000-4000-8000-000000000000");
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});

describe("makeRandomId", () => {
  it("devolve 32 hex e é aceito por getDeviceId", () => {
    const fakeCrypto = {
      getRandomValues<T extends ArrayBufferView | null>(array: T): T {
        (array as unknown as Uint8Array).fill(171);
        return array;
      },
    };
    const id = makeRandomId(fakeCrypto);
    expect(id).toBe("ab".repeat(16));
    expect(getDeviceId(new FakeStorage(), () => id)).toBe(id);
  });
});
