import { Phone } from "lucide-react";

/** Barra fixa no rodapé: mesmo texto e posição em todas as telas (menos /alarme). */
export function Call192Bar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-divider bg-white"
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto max-w-[420px] px-4 pt-2">
        <a
          href="tel:192"
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-alarm text-lg font-semibold text-alarm-fg"
        >
          <Phone aria-hidden="true" className="size-5" />
          Ligar 192
        </a>
        {/* Em tela baixa (zoom de texto/navegador a 200%, celular pequeno) a legenda sai para a barra
            não comer metade da tela; o botão e o texto "Ligar 192" continuam. Medida em rem acompanha o zoom. */}
        <p className="mt-1 text-center text-small text-meta [@media(max-height:40rem)]:hidden">
          Para qualquer emergência. A ligação é grátis.
        </p>
      </div>
    </div>
  );
}
