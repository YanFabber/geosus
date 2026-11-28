"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapPin, LocateFixed } from "lucide-react";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";

export interface MapPin {
  id: string;
  index: number;
  lat: number;
  lng: number;
  name: string;
  /** Cor do pino (CSS). Padrão: cor da marca. */
  color?: string;
}

export interface MapOrigin {
  lat: number;
  lng: number;
  tipo: "gps" | "bairro";
  label: string;
}

export interface UnitMapProps {
  pins: MapPin[];
  origin: MapOrigin | null;
  fitOrigin: { lat: number; lng: number } | null;
  activeId: string;
  overview: boolean;
  fitRevision: number;
  onOverviewChange: (overview: boolean) => void;
  onPinClick: (id: string) => void;
}

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const PIN_TOUCH = 44;

function pinIcon(index: number, active: boolean, color = "var(--brand)"): L.DivIcon {
  const size = active ? 40 : 34;
  const colors = active
    ? `background:${color};color:var(--brand-fg);`
    : `background:var(--card);color:${color};`;
  const circle =
    `${colors}width:${size}px;height:${size}px;border:3px solid ${color};border-radius:9999px;` +
    "display:flex;align-items:center;justify-content:center;font:700 18px/1 system-ui,sans-serif;" +
    "box-shadow:0 2px 6px rgba(0,0,0,.35);";
  return L.divIcon({
    className: "",
    html:
      `<div style="width:${PIN_TOUCH}px;height:${PIN_TOUCH}px;display:flex;align-items:center;` +
      `justify-content:center;"><div style="${circle}">${index}</div></div>`,
    iconSize: [PIN_TOUCH, PIN_TOUCH],
    iconAnchor: [PIN_TOUCH / 2, PIN_TOUCH / 2],
  });
}

function originIcon(approximate: boolean): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<span class="result-map-origin${approximate ? " result-map-origin--approximate" : ""}">` +
      '<span class="result-map-origin-dot"></span></span>',
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  });
}

const GPS_ICON = originIcon(false);
const BAIRRO_ICON = originIcon(true);

function FitToPoints({ points, overview, revision }: {
  points: L.LatLngTuple[];
  overview: boolean;
  revision: number;
}) {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (points.length === 0) return;
    map.invalidateSize({ pan: false });
    map.fitBounds(L.latLngBounds(points), {
      paddingTopLeft: [36, 36],
      paddingBottomRight: [44, 52],
      maxZoom: overview ? 16 : 17,
    });
  }, [map, overview, points, revision]);
  return null;
}

export default function UnitMap({
  pins, origin, fitOrigin, activeId, overview, fitRevision, onOverviewChange, onPinClick,
}: UnitMapProps) {
  const selected = pins.find((pin) => pin.id === activeId) ?? pins[0];
  const points = useMemo<L.LatLngTuple[]>(() => {
    const destinations = overview ? pins : selected ? [selected] : [];
    const list = destinations.map((pin): L.LatLngTuple => [pin.lat, pin.lng]);
    return fitOrigin ? [...list, [fitOrigin.lat, fitOrigin.lng]] : list;
  }, [overview, pins, selected, fitOrigin]);

  return (
    <div className="isolate overflow-hidden rounded-[var(--radius)] border border-divider bg-card">
      <header className="flex flex-wrap items-center justify-between gap-x-3 border-b border-divider px-4 py-2">
        <div className="py-1">
          <h2 id="unit-map-heading" className="text-lg font-semibold text-ink">Mapa das unidades</h2>
          {origin ? (
            <p className="mt-0.5 flex items-center gap-1.5 text-small text-meta">
              <LocateFixed aria-hidden="true" className="size-4 shrink-0 text-brand" />
              {origin.label}
            </p>
          ) : null}
        </div>
        {pins.length > 1 ? (
          <button
            type="button"
            onClick={() => onOverviewChange(!overview)}
            className="min-h-12 rounded-lg px-2 text-small font-semibold text-brand underline-offset-4 hover:underline"
          >
            {overview ? "Ver selecionada" : "Ver todas"}
          </button>
        ) : null}
      </header>
      <MapContainer
        center={points[0] ?? [-7.1195, -34.845]}
        zoom={15}
        className="result-map-viewport w-full"
        scrollWheelZoom={false}
        attributionControl={false}
      >
        <TileLayer url={TILE_URL} maxZoom={19} />
        <FitToPoints points={points} overview={overview} revision={fitRevision} />
        {origin && selected && !overview ? (
          <Polyline
            positions={[[origin.lat, origin.lng], [selected.lat, selected.lng]]}
            pathOptions={{ color: "#3d8fb8", dashArray: "5 7", opacity: 0.8, weight: 3 }}
            interactive={false}
          />
        ) : null}
        {origin ? (
          <Marker
            position={[origin.lat, origin.lng]}
            icon={origin.tipo === "gps" ? GPS_ICON : BAIRRO_ICON}
            interactive={false}
            keyboard={false}
          >
            <Tooltip permanent direction="bottom" offset={[0, 24]} opacity={1}>
              {origin.label}
            </Tooltip>
          </Marker>
        ) : null}
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            position={[pin.lat, pin.lng]}
            icon={pinIcon(pin.index, pin.id === selected?.id, pin.color)}
            title={`${pin.index}. ${pin.name}`}
            alt={`Unidade ${pin.index}: ${pin.name}`}
            zIndexOffset={pin.id === selected?.id ? 1000 : 0}
            eventHandlers={{ click: () => onPinClick(pin.id) }}
          />
        ))}
      </MapContainer>
      <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-small text-meta">
        {origin && !overview ? (
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="w-5 border-t-2 border-dashed border-brand" />
            Linha reta até a unidade
          </span>
        ) : null}
        <span className="flex items-center gap-1.5">
          <MapPin aria-hidden="true" className="size-3.5" />
          © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            OpenStreetMap contributors
          </a>
        </span>
      </footer>
    </div>
  );
}
