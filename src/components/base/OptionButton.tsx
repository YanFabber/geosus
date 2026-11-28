import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface OptionButtonProps {
  label: string;
  onSelect: () => void;
  selected?: boolean;
  disabled?: boolean;
}

/** Opção de resposta. Todas têm o mesmo peso visual: risco nunca é mais fraco que "não". */
export function OptionButton({ label, onSelect, selected, disabled }: OptionButtonProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected ? true : undefined}
      className={cn(
        "flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border-[1.5px] border-line bg-white px-4 py-3 text-left text-lg text-ink",
        "disabled:opacity-60",
        selected && "border-brand bg-surface ring-2 ring-brand",
      )}
    >
      <span>{label}</span>
      {selected ? <Check aria-hidden="true" className="size-5 shrink-0 text-brand" /> : null}
    </button>
  );
}
