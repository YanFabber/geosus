export type ShareOutcome = "ok" | "indisponivel" | "erro";

export interface ClipboardLike {
  writeText?: (text: string) => Promise<void>;
}

export interface NavigatorShareLike {
  share?: (data: { text: string; title?: string }) => Promise<void>;
}

/** Copia o texto. Ex.: await copyText(resumo, navigator.clipboard). */
export async function copyText(
  text: string,
  clipboard: ClipboardLike | undefined,
): Promise<ShareOutcome> {
  if (!clipboard?.writeText) return "indisponivel";
  try {
    await clipboard.writeText(text);
    return "ok";
  } catch {
    return "erro";
  }
}

/** Abre a folha de compartilhamento do sistema. Cancelar (AbortError) não é erro. */
export async function shareText(
  text: string,
  nav: NavigatorShareLike | undefined,
  title?: string,
): Promise<ShareOutcome> {
  if (!nav?.share) return "indisponivel";
  try {
    await nav.share({ text, title });
    return "ok";
  } catch (error) {
    return isAbort(error) ? "ok" : "erro";
  }
}

function isAbort(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}
