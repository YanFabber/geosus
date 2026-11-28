"use client";

import type { ReactNode } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}

/**
 * Folha ancorada embaixo (celular), sobre o Dialog do base-ui. Não usa o DialogContent do shadcn
 * porque ele é centralizado e traz o botão de fechar em inglês.
 */
export function BottomSheet({ open, onOpenChange, title, description, children }: BottomSheetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/40" />
        <DialogPrimitive.Popup
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] w-full max-w-[420px] flex-col gap-4 overflow-y-auto rounded-t-2xl bg-card p-4 text-base text-ink outline-none duration-150 data-open:animate-in data-open:slide-in-from-bottom data-closed:animate-out data-closed:slide-out-to-bottom"
          style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}
        >
          <div className="flex items-start justify-between gap-3">
            <DialogTitle className="text-xl leading-snug font-semibold">{title}</DialogTitle>
            <DialogPrimitive.Close
              aria-label="Fechar"
              // Dentro do padding (antes -mr-2 cortava o contorno de foco na borda da folha); contorno só no teclado.
              className="-mt-1 flex size-12 shrink-0 items-center justify-center rounded-full bg-surface text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X aria-hidden="true" className="size-6" />
            </DialogPrimitive.Close>
          </div>
          {description ? (
            // Direto do base-ui: o DialogDescription do shadcn traz `text-sm` (14px), que ganhava do `text-small` (15px).
            <DialogPrimitive.Description className="text-small text-meta">{description}</DialogPrimitive.Description>
          ) : null}
          {children}
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}
