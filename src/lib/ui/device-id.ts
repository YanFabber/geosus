export type DeviceStorage = Pick<Storage, "getItem" | "setItem">;

export const DEVICE_STORAGE_KEY = "geosus.device";

const VALID_ID = /^[A-Za-z0-9-]{8,64}$/;

// Com storage bloqueado (Safari privado) o id vale só até recarregar a página.
let memoryId: string | null = null;

/**
 * Id anônimo e aleatório deste aparelho; o servidor guarda só o hash (AGENTS.md, regra 6).
 * Ex.: getDeviceId(localStorage, () => crypto.randomUUID()).
 */
export function getDeviceId(
  storage: DeviceStorage | undefined,
  randomUUID: () => string,
): string {
  const stored = readStored(storage);
  if (stored) return stored;
  const created = randomUUID();
  if (writeStored(storage, created)) return created;
  memoryId = memoryId ?? created;
  return memoryId;
}

function readStored(storage: DeviceStorage | undefined): string | null {
  try {
    const value = storage?.getItem(DEVICE_STORAGE_KEY) ?? null;
    return value && VALID_ID.test(value) ? value : memoryId;
  } catch {
    return memoryId;
  }
}

function writeStored(storage: DeviceStorage | undefined, id: string): boolean {
  if (!storage) return false;
  try {
    storage.setItem(DEVICE_STORAGE_KEY, id);
    return true;
  } catch {
    return false;
  }
}

/**
 * 32 caracteres hex aleatórios. `crypto.randomUUID` só existe em contexto seguro (https),
 * e o teste pela rede local é http; `getRandomValues` funciona nos dois.
 * Ex.: getDeviceId(localStorage, () => makeRandomId(crypto)).
 */
export function makeRandomId(source: Pick<Crypto, "getRandomValues">): string {
  const bytes = source.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Só para testes: esquece o id guardado em memória. */
export function resetDeviceIdMemory(): void {
  memoryId = null;
}
