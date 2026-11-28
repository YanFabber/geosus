"use client";

import Link from "next/link";
import { Phone } from "lucide-react";
import { AppHeader } from "@/components/base/AppHeader";
import { PrimaryButton } from "@/components/base/PrimaryButton";
import { useFocusHeading } from "@/components/base/useFocusHeading";
import type { UnitsResponse } from "@/lib/ui/contracts";
import { CVV_PHONE, SAMU_PHONE, fallbackHospitalLine } from "@/lib/ui/alarm-copy";

interface AlarmScreenProps {
  sinal: string | null;
  motivo: string | null;
  showCvv: boolean;
  nearest: UnitsResponse | null;
}

/** Tela "Ligue 192 agora". Funciona sem estado salvo (versão genérica). */
export function AlarmScreen({ sinal, motivo, showCvv, nearest }: AlarmScreenProps) {
  const headingRef = useFocusHeading<HTMLHeadingElement>();

  return (
    <>
      <AppHeader />
      <section className="bg-alarm text-alarm-fg">
        <div className="mx-auto max-w-[420px] px-4 py-6">
          <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold outline-none">
            Ligue 192 agora
          </h1>
          <p className="mt-1 text-lg">SAMU · ligação grátis</p>
        </div>
      </section>
      <main className="mx-auto w-full max-w-[420px] flex-1 space-y-5 px-4 pb-12 pt-6">
        {/* O botão vem primeiro: a faixa vermelha acima parece clicável, então a ação fica logo embaixo dela. */}
        <PrimaryButton tone="alarm" asLink={{ href: `tel:${SAMU_PHONE}` }}>
          <Phone aria-hidden="true" className="size-5" />
          Ligar {SAMU_PHONE}
        </PrimaryButton>
        <p className="text-lg text-ink">O que você contou pode ser grave. Não espere melhorar.</p>
        {sinal ? (
          <p className="text-lg text-ink">
            Motivo: <strong className="font-semibold">{sinal}</strong>
          </p>
        ) : null}
        {motivo && motivo !== sinal ? <p className="text-base text-meta">{motivo}</p> : null}
        <p className="text-lg font-medium text-ink">Não vá dirigindo sozinho.</p>

        {showCvv ? <CvvBlock /> : null}
        <HospitalFallback nearest={nearest} />

        <Link
          href="/"
          className="flex min-h-12 items-center text-base font-semibold text-brand underline underline-offset-4"
        >
          Voltar e corrigir o que escrevi
        </Link>
      </main>
    </>
  );
}

function CvvBlock() {
  return (
    <div className="space-y-3 rounded-xl border-[1.5px] border-line bg-white p-4">
      <p className="text-lg text-ink">
        Você não está sozinho. Ligue também para o CVV: {CVV_PHONE}, 24 horas, grátis.
      </p>
      <PrimaryButton asLink={{ href: `tel:${CVV_PHONE}` }}>
        <Phone aria-hidden="true" className="size-5" />
        Ligar {CVV_PHONE}
      </PrimaryButton>
    </div>
  );
}

function HospitalFallback({ nearest }: { nearest: UnitsResponse | null }) {
  const hospital = nearest
    ? { nome: nearest.unidade.nome, distanciaKm: nearest.distanciaKm }
    : null;
  return (
    <div className="space-y-2">
      <p className="text-base text-ink">{fallbackHospitalLine(hospital)}</p>
      {nearest ? (
        <a
          href={nearest.comoChegarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 w-full items-center justify-center rounded-xl border-[1.5px] border-brand bg-white px-4 text-base font-semibold text-brand"
        >
          Como chegar ao hospital<span className="sr-only"> (abre o Google Maps)</span>
        </a>
      ) : null}
    </div>
  );
}
