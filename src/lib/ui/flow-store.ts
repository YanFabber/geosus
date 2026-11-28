"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { FlowState } from "./contracts";

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const FLOW_KEY = "geosus.flow";
export const FLOW_EVENT = "geosus:flow";

// Safari em aba privada lança em setItem; guardamos aqui só quando o storage falha.
let memoryFallback: string | null = null;

export function emptyFlow(): FlowState {
  return {
    relato: "",
    turnos: [],
    pergunta: null,
    resultado: null,
    alarme: null,
    origem: null,
    source: "api",
    demo: false,
  };
}

function readRaw(storage: StorageLike): string | null {
  try {
    return storage.getItem(FLOW_KEY);
  } catch {
    return memoryFallback;
  }
}

function notifyChange(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(FLOW_EVENT));
}

/** Converte a string salva em FlowState; JSON inválido ou fora do formato vira null. */
export function parseFlow(raw: string | null): FlowState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
    return { ...emptyFlow(), ...(parsed as Partial<FlowState>) };
  } catch {
    return null;
  }
}

/** Lê o estado do fluxo. Ex.: `readFlow(sessionStorage)?.relato` */
export function readFlow(storage: StorageLike): FlowState | null {
  return parseFlow(readRaw(storage));
}

/** Mescla `patch` no estado atual (ou num estado vazio) e avisa quem escuta. */
export function writeFlow(storage: StorageLike, patch: Partial<FlowState>): void {
  const next = { ...(readFlow(storage) ?? emptyFlow()), ...patch };
  const raw = JSON.stringify(next);
  try {
    storage.setItem(FLOW_KEY, raw);
  } catch {
    memoryFallback = raw;
  }
  notifyChange();
}

/** Apaga o estado ("Começar de novo"). */
export function clearFlow(storage: StorageLike): void {
  memoryFallback = null;
  try {
    storage.removeItem(FLOW_KEY);
  } catch {
    // storage indisponível: o fallback em memória já foi limpo
  }
  notifyChange();
}

function browserStorage(): StorageLike | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

const MEMORY_STORAGE: StorageLike = {
  getItem: () => memoryFallback,
  setItem: (_key, value) => {
    memoryFallback = value;
  },
  removeItem: () => {
    memoryFallback = null;
  },
};

/** Storage da sessão atual; só chamar no cliente (handlers de evento e efeitos). */
export function sessionFlowStorage(): StorageLike {
  return browserStorage() ?? MEMORY_STORAGE;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(FLOW_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(FLOW_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getRawSnapshot(): string | null {
  const storage = browserStorage();
  return storage ? readRaw(storage) : memoryFallback;
}

/**
 * Estado do fluxo no cliente. No servidor e na hidratação devolve null
 * (a página pré-renderizada mostra LoadingState, sem erro de hidratação).
 */
export function useFlowState(): FlowState | null {
  const raw = useSyncExternalStore(subscribe, getRawSnapshot, () => null);
  return useMemo(() => parseFlow(raw), [raw]);
}

function subscribeNever(): () => void {
  return () => {};
}

/** false no servidor e na hidratação, true depois: distingue "carregando" de "sem estado". */
export function useClientReady(): boolean {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}
