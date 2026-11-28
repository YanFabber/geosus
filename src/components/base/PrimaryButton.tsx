import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  tone?: "brand" | "alarm";
  asLink?: { href: string; external?: boolean };
}

const TONES = {
  brand: "bg-brand text-brand-fg",
  alarm: "bg-alarm text-alarm-fg",
} as const;

/** Botão principal: largura total, 56px, texto sempre visível. `asLink` renderiza <a>. */
export function PrimaryButton({
  loading = false,
  tone = "brand",
  asLink,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: PrimaryButtonProps) {
  const classes = cn(
    "flex min-h-14 w-full items-center justify-center gap-2 rounded-xl px-4 text-lg font-semibold",
    TONES[tone],
    "disabled:opacity-60",
    className,
  );

  if (asLink) return renderLink(asLink, classes, children);
  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 aria-hidden="true" className="size-5 animate-spin" /> : null}
      {children}
    </button>
  );
}

function renderLink(
  link: { href: string; external?: boolean },
  classes: string,
  children: ReactNode,
) {
  if (link.href.startsWith("/") && !link.external) {
    return (
      <Link href={link.href} className={classes}>
        {children}
      </Link>
    );
  }
  const opensTab = link.external === true;
  return (
    <a
      href={link.href}
      className={classes}
      target={opensTab ? "_blank" : undefined}
      rel={opensTab ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
