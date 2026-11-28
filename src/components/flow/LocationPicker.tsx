"use client";

import { type RefObject, useEffect, useId, useRef, useState } from "react";
import { LocateFixed, MapPin } from "lucide-react";
import { bairroAt } from "@/lib/ui/bairro-geography";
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
  return origem.tipo === "gps" ? (origem.bairro ?? "sua localização") : origem.bairro;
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
  const gpsButtonRef = useRef<HTMLButtonElement>(null);
  const changeButtonRef = useRef<HTMLButtonElement>(null);
  const movedByUser = useRef(false);
  const selectId = useId();

  useEffect(() => {
    if (mode === "bairro") selectRef.current?.focus();
  }, [mode]);

  // Ao alternar entre "escolher" e "Perto de: …" o botão focado some; sem isto o foco cai no <body> (WCAG 2.4.3).
  useEffect(() => {
    if (!movedByUser.current) return;
    movedByUser.current = false;
    (editing ? gpsButtonRef : changeButtonRef).current?.focus();
  }, [editing, value]);

  function choose(origem: Origem) {
    movedByUser.current = true;
    onChange(origem);
    setEditing(false);
    setMode("idle");
    setMessage("");
  }

  async function useGps() {
    setMode("locating");
    setMessage("Procurando sua localização…");
    const outcome = await requestPosition(navigator.geolocation);
    if (outcome.ok) {
      const { lat, lng } = outcome;
      const bairro = await bairroAt({ lat, lng }).catch(() => undefined);
      return choose({ tipo: "gps", lat, lng, bairro });
    }
    setMessage(geoErrorMessage(outcome.kind));
    setMode("bairro");
  }

  function startEditing() {
    movedByUser.current = true;
    setEditing(true);
  }

  if (value && !editing) {
    return <CurrentOrigin value={value} onChangeRequest={startEditing} buttonRef={changeButtonRef} />;
  }

  // Em "full" (/resultado) o seletor aparece dentro de blocos que já têm o seu h2 ("Escolha o seu bairro"):
  // um h2 aqui ficaria aninhado no outro. O rótulo vira parágrafo e continua nomeando a região.
  const TitleTag = variant === "full" ? "p" : "h2";

  return (
    <section aria-labelledby={`${selectId}-titulo`} className="space-y-1.5">
      <TitleTag
        id={`${selectId}-titulo`}
        className={variant === "full" ? "text-lg font-semibold text-ink" : "text-base font-medium text-ink"}
      >
        Onde você está?
      </TitleTag>
      {variant === "full" ? (
        <p className="text-base text-ink">Usamos a sua localização para calcular a distância e estimar o tempo até as unidades.</p>
      ) : null}
      <button
        ref={gpsButtonRef}
        type="button"
        onClick={useGps}
        disabled={mode === "locating"}
        className={SECONDARY_BUTTON}
      >
        <LocateFixed aria-hidden="true" className="size-5" />
        Usar minha localização
      </button>
      {mode !== "bairro" ? (
        <button type="button" onClick={() => setMode("bairro")} className={SECONDARY_BUTTON}>
          <MapPin aria-hidden="true" className="size-5" />
          Escolher bairro manualmente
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

interface CurrentOriginProps {
  value: Origem;
  onChangeRequest: () => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
}

function CurrentOrigin({ value, onChangeRequest, buttonRef }: CurrentOriginProps) {
  return (
    <p className="flex min-h-12 items-center justify-between gap-3 text-base text-ink">
      <span>
        Perto de: <strong className="font-semibold">{describeOrigem(value)}</strong>
      </span>
      <button
        ref={buttonRef}
        type="button"
        onClick={onChangeRequest}
        className="min-h-12 shrink-0 px-2 text-base font-semibold text-brand underline underline-offset-4"
      >
        Trocar
      </button>
    </p>
  );
}
