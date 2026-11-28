"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";

export interface MapPin {
  id: string;
  index: number;
  lat: number;
  lng: number;
  name: string;
}

export interface UnitMapProps {
  pins: MapPin[];
  origin: { lat: number; lng: number } | null;
  activeId: string | null;
  onPinClick: (id: string) => void;
}

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const FIT_PADDING: L.PointTuple = [36, 36];
const FIT_MAX_ZOOM = 16;

// divIcon (HTML numerado) em vez do marcador padrão: o ícone de imagem do Leaflet quebra com bundler.
// A caixa externa tem 44px (alvo de toque, WCAG 2.5.5); o círculo visível fica menor dentro dela.
const PIN_TOUCH = 44;

function pinIcon(index: number, active: boolean): L.DivIcon {
  const size = active ? 40 : 34;
  const colors = active
    ? "background:var(--brand);color:var(--brand-fg);"
    : "background:var(--card);color:var(--brand);";
  const circle =
    `${colors}width:${size}px;height:${size}px;border:3px solid var(--brand);border-radius:9999px;` +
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

const ORIGIN_ICON = L.divIcon({
  className: "",
  html:
    '<div style="width:16px;height:16px;border-radius:9999px;background:var(--ink);' +
    'border:3px solid #fff;box-shadow:0 0 0 2px var(--ink);"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function FitToPoints({ points }: { points: L.LatLngTuple[] }) {
  const map = useMap();
  const key = points.map(([lat, lng]) => `${lat},${lng}`).join("|");
  useEffect(() => {
    if (points.length === 0) return;
    map.fitBounds(L.latLngBounds(points), { padding: FIT_PADDING, maxZoom: FIT_MAX_ZOOM });
    // `key` resume `points`; refazer o enquadramento só quando as coordenadas mudam.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
}

export default function UnitMap({ pins, origin, activeId, onPinClick }: UnitMapProps) {
  const points = useMemo<L.LatLngTuple[]>(() => {
    const list = pins.map((p): L.LatLngTuple => [p.lat, p.lng]);
    return origin ? [...list, [origin.lat, origin.lng]] : list;
  }, [pins, origin]);

  return (
    <div
      role="region"
      aria-label="Mapa das unidades"
      // `isolate`: os painéis do Leaflet usam z-index até 1000 e cobririam as folhas (Dialog z-50) e a barra 192.
      className="isolate overflow-hidden rounded-[var(--radius)] border border-divider bg-card"
    >
      <MapContainer
        center={points[0] ?? [-7.1195, -34.845]}
        zoom={13}
        className="h-[200px] w-full"
        scrollWheelZoom={false}
        dragging={false}
        touchZoom={false}
        doubleClickZoom={false}
        boxZoom={false}
        keyboard={false}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url={TILE_URL} maxZoom={19} />
        <FitToPoints points={points} />
        {origin && (
          <Marker position={[origin.lat, origin.lng]} icon={ORIGIN_ICON} title="Você está aqui" interactive={false} />
        )}
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            position={[pin.lat, pin.lng]}
            icon={pinIcon(pin.index, pin.id === activeId)}
            title={`${pin.index}. ${pin.name}`}
            alt={`Unidade ${pin.index}: ${pin.name}`}
            zIndexOffset={pin.id === activeId ? 1000 : 0}
            eventHandlers={{ click: () => onPinClick(pin.id) }}
          />
        ))}
      </MapContainer>
      <p className="px-3 py-1.5 text-small text-meta">
        ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          OpenStreetMap contributors
        </a>
      </p>
    </div>
  );
}
