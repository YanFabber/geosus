"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { DemoBanner } from "@/components/base/DemoBanner";
import { LocationPicker } from "@/components/flow/LocationPicker";
import { OccupancyLine } from "@/components/occupancy/OccupancyLine";
import { useOccupancy } from "@/components/occupancy/useOccupancy";
import UnitMapLazy from "@/components/result/UnitMapLazy";
import { lookupCatalog, lookupUnits } from "@/lib/ui/api-client";
import type { Origem, TipoUnidade, Unidade } from "@/lib/ui/contracts";
import { sessionFlowStorage, useClientReady, useFlowState, writeFlow } from "@/lib/ui/flow-store";
import { collectUnits, filterUnits, MAP_FILTERS, type MapFilter, type MapUnit, CATEGORY_COLOR } from "@/lib/ui/map-units";
import { formatDistance, isOpenNow, openingLine } from "@/lib/ui/result-copy";
import { cn } from "@/lib/utils";
import { UnitDetail } from "./UnitDetail";

const SERVICOS: TipoUnidade[] = ["usf", "upa", "hospital"];
const TIPO_LABEL: Record<TipoUnidade, string> = { usf: "USF", upa: "UPA", hospital: "Hospital" };

type Loaded = { key: string; units: MapUnit[]; mock: boolean; failed: boolean };

function origemKey(origem: Origem | null): string {
  if (!origem) return "cidade";
  return origem.tipo === "gps" ? `gps:${origem.lat},${origem.lng}` : `bairro:${origem.bairro}`;
}

/** Aba Mapa: todas as unidades de João Pessoa, com filtro por tipo e por bairro. O local (opcional) dá a distância. */
export function MapaView() {
  const ready = useClientReady();
  const flow = useFlowState();
  const origem = flow?.origem ?? null;
  const key = origemKey(origem);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [filter, setFilter] = useState<MapFilter>("todas");
  const [bairro, setBairro] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fromExamples = () => Promise.allSettled(origem ? SERVICOS.map((s) => lookupUnits(s, origem)) : []);
    lookupCatalog(origem)
      .then(async (catalog) => {
        if (catalog) {
          if (!cancelled) setLoaded({ key, units: catalog, mock: false, failed: false });
          return null;
        }
        return fromExamples();
      })
      .catch(() => fromExamples())
      .then((results) => {
      if (cancelled || !results) return;
      const ok = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      setLoaded({
        key,
        units: collectUnits(ok.flatMap((r) => (r.value.kind === "ok" ? [r.value.units] : []))),
        mock: ok.some((r) => r.source === "mock"),
        failed: ok.length === 0,
      });
    });
    return () => {
      cancelled = true;
    };
    // `key` resume `origem`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = loaded && loaded.key === key ? loaded : null;
  const bairros = useMemo(
    () => [...new Set((current?.units ?? []).map((u) => u.unidade.bairro))].sort((a, b) => a.localeCompare(b, "pt-BR")),
    [current],
  );
  const visible = useMemo(
    () => filterUnits(current?.units ?? [], filter).filter((u) => !bairro || u.unidade.bairro === bairro),
    [current, filter, bairro],
  );
  const active = visible.find((u) => u.unidade.id === activeId) ?? null;
  const detail = visible.find((u) => u.unidade.id === detailId) ?? null;
  const openDetail = (id: string) => {
    setActiveId(id);
    setDetailId(id);
  };

  function changeOrigem(next: Origem) {
    writeFlow(sessionFlowStorage(), { origem: next });
    setActiveId(null);
  }

  if (!ready) return null;

  return (
    <>
      <h1 className="text-2xl font-semibold text-ink">Unidades de saúde em João Pessoa</h1>

      <>
          {current?.mock ? <DemoBanner kind="mock" /> : null}
          <div role="group" aria-label="Filtrar por tipo de unidade" className="flex gap-1.5">
            {MAP_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => {
                  setFilter(f.id);
                  setActiveId(null);
                }}
                style={
                  filter === f.id
                    ? { background: CATEGORY_COLOR[f.id], borderColor: CATEGORY_COLOR[f.id] }
                    : { color: CATEGORY_COLOR[f.id], borderColor: CATEGORY_COLOR[f.id] }
                }
                className={cn(
                  "min-h-12 flex-1 rounded-xl border-[1.5px] px-1 text-[15px] font-semibold whitespace-nowrap",
                  filter === f.id ? "text-brand-fg" : "bg-card",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="block text-base font-medium text-ink">
            Bairro da unidade
            <select
              value={bairro}
              onChange={(e) => {
                setBairro(e.target.value);
                setActiveId(null);
              }}
              className="mt-1 block min-h-12 w-full rounded-xl border-[1.5px] border-line bg-card px-3 text-base text-ink"
            >
              <option value="">Todos os bairros</option>
              {bairros.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </label>

          {!current ? (
            <p role="status" className="py-8 text-center text-base text-meta">
              Buscando unidades…
            </p>
          ) : current.failed ? (
            <p role="alert" className="rounded-2xl border border-divider bg-card p-4 text-base text-ink">
              Não conseguimos carregar as unidades agora. Em caso de urgência, procure a UPA mais próxima ou ligue 192.
            </p>
          ) : visible.length === 0 ? (
            <p className="rounded-2xl border border-divider bg-card p-4 text-base text-ink">
              Nenhuma unidade encontrada com estes filtros.
            </p>
          ) : (
            <>
              <UnitMapLazy
                pins={visible.map((u, i) => ({
                  id: u.unidade.id,
                  index: i + 1,
                  lat: u.unidade.lat,
                  lng: u.unidade.lng,
                  name: u.unidade.nome,
                  color: CATEGORY_COLOR[u.unidade.tipo],
                }))}
                origin={origem?.tipo === "gps" ? { lat: origem.lat, lng: origem.lng, tipo: "gps", label: "Você está aqui" } : null}
                fitOrigin={origem?.tipo === "gps" && !bairro ? { lat: origem.lat, lng: origem.lng } : null}
                activeId={active?.unidade.id ?? visible[0].unidade.id}
                overview={active === null}
                fitRevision={0}
                onOverviewChange={(all) => setActiveId(all ? null : visible[0].unidade.id)}
                onPinClick={openDetail}
              />
              <UnitDetail unit={detail} onClose={() => setDetailId(null)} />
              <p className="text-base font-semibold text-ink" aria-live="polite">
                {visible.length === 1 ? "1 unidade no mapa" : `${visible.length} unidades no mapa`}
              </p>
              <ul className="space-y-2">
                {visible.map((u, i) => (
                  <UnitRow
                    key={u.unidade.id}
                    index={i + 1}
                    unit={u}
                    active={u.unidade.id === active?.unidade.id}
                    onSelect={() => openDetail(u.unidade.id)}
                  />
                ))}
              </ul>
            </>
          )}
      </>

      <LocationPicker value={origem} onChange={changeOrigem} variant={origem ? "compact" : "full"} />

      <a
        href="tel:192"
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-alarm px-4 text-base font-semibold text-alarm-fg"
      >
        <Phone aria-hidden="true" className="size-4" />
        Emergência? Ligar 192
      </a>
      <p className="flex justify-center gap-6 text-base">
        <Link href="/unidade" className="flex min-h-12 items-center text-brand underline underline-offset-4">
          Sou da unidade
        </Link>
      </p>
    </>
  );
}

function UnitRow(props: { index: number; unit: MapUnit; active: boolean; onSelect: () => void }) {
  const { index, unit, active, onSelect } = props;
  const u: Unidade = unit.unidade;
  const occupancy = useOccupancy();
  const agora = new Date();
  return (
    <li
      className={cn(
        "rounded-2xl border bg-card p-3",
        active ? "border-brand ring-2 ring-brand" : "border-divider",
      )}
    >
      <button type="button" onClick={onSelect} aria-pressed={active} className="flex w-full items-start gap-3 text-left">
        <span
          aria-hidden="true"
          style={{ background: CATEGORY_COLOR[u.tipo] }}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-lg font-bold text-brand-fg"
        >
          {index}
        </span>
        <span className="min-w-0">
          <span className="block text-small font-medium text-meta">
            {TIPO_LABEL[u.tipo]} · {openingLine(u, isOpenNow(u, agora), agora)}
            {Number.isFinite(unit.distanciaKm) ? ` · ${formatDistance(unit.distanciaKm)}` : ""}
          </span>
          <span className="block text-lg leading-snug font-semibold text-ink">{u.nome}</span>
          <span className="flex items-start gap-1 text-base text-ink">
            <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
            {u.endereco} · {u.bairro}
          </span>
          <OccupancyLine occupancy={occupancy.get(u.id)} tipo={u.tipo} />
        </span>
      </button>
    </li>
  );
}
