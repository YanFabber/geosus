"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LocateFixed, MapPin } from "lucide-react";
import { BAIRROS } from "@/lib/ui/bairros";
import type { Origem } from "@/lib/ui/contracts";
import { geoErrorMessage, requestPosition } from "@/lib/ui/geolocation";

interface LocationPickerProps {
  value: Origem | null;
  onChange: (origem: Origem) => void;
  variant: "compact" | "full";
}

type Mode = "idle" | "locating" | "bairro";

const SECONDARY_BUTTON =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand bg-white px-4 text-base font-semibold text-brand disabled:opacity-60";

function describeOrigem(origem: Origem): string {
  return origem.tipo === "gps" ? "sua localização" : origem.bairro;
}

/**
 * Origem da busca. O GPS só é pedido depois do toque em "Usar minha localização";
 * se negar ou der timeout, abre o seletor de bairro com foco nele.
 */
export function LocationPicker({ value, onChange, variant }: LocationPickerProps) {
  const [editing, setEditing] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [message, setMessage] = useState("");
  const selectRef = useRef<HTMLSelectElement>(null);
  const selectId = useId();

  useEffect(() => {
    if (mode === "bairro") selectRef.current?.focus();
  }, [mode]);

  function choose(origem: Origem) {
    onChange(origem);
    setEditing(false);
    setMode("idle");
    setMessage("");
  }

  async function useGps() {
    setMode("locating");
    setMessage("Procurando sua localização…");
    const outcome = await requestPosition(navigator.geolocation);
    if (outcome.ok) return choose({ tipo: "gps", lat: outcome.lat, lng: outcome.lng });
    setMessage(geoErrorMessage(outcome.kind));
    setMode("bairro");
  }

  if (value && !editing) return <CurrentOrigin value={value} onChangeRequest={() => setEditing(true)} />;

  return (
    <section aria-labelledby={`${selectId}-titulo`} className="space-y-3">
      <h2
        id={`${selectId}-titulo`}
        className={variant === "full" ? "text-lg font-semibold text-ink" : "text-base font-medium text-ink"}
      >
        Onde você está?
      </h2>
      {variant === "full" ? (
        <p className="text-base text-ink">Assim achamos a unidade aberta mais perto de você.</p>
      ) : null}
      <button type="button" onClick={useGps} disabled={mode === "locating"} className={SECONDARY_BUTTON}>
        <LocateFixed aria-hidden="true" className="size-5" />
        Usar minha localização
      </button>
      {mode !== "bairro" ? (
        <button type="button" onClick={() => setMode("bairro")} className={SECONDARY_BUTTON}>
          <MapPin aria-hidden="true" className="size-5" />
          Escolher bairro
        </button>
      ) : null}
      <p role="status" aria-live="polite" className={message ? "text-small text-ink" : "sr-only"}>
        {message}
      </p>
      {mode === "bairro" ? (
        <div>
          <label htmlFor={selectId} className="mb-1 block text-base font-medium text-ink">
            Seu bairro em João Pessoa
          </label>
          <select
            ref={selectRef}
            id={selectId}
            defaultValue=""
            onChange={(e) => e.target.value && choose({ tipo: "bairro", bairro: e.target.value })}
            className="min-h-12 w-full rounded-xl border-[1.5px] border-line bg-white px-3 text-lg text-ink"
          >
            <option value="">Escolha o bairro</option>
            {BAIRROS.map((bairro) => (
              <option key={bairro} value={bairro}>
                {bairro}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </section>
  );
}

function CurrentOrigin({ value, onChangeRequest }: { value: Origem; onChangeRequest: () => void }) {
  return (
    <p className="flex min-h-12 items-center justify-between gap-3 text-base text-ink">
      <span>
        Perto de: <strong className="font-semibold">{describeOrigem(value)}</strong>
      </span>
      <button
        type="button"
        onClick={onChangeRequest}
        className="min-h-12 shrink-0 px-2 text-base font-semibold text-brand underline underline-offset-4"
      >
        Trocar
      </button>
    </p>
  );
}
