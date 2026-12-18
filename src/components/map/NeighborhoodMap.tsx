"use client";
import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";

export type MapPoint = { slug: string; name: string; lat: number; lng: number; total: number; top: string; href: string };

export default function NeighborhoodMap({ points }: { points: MapPoint[] }) {
  const max = Math.max(1, ...points.map((p) => p.total));
  return (
    <MapContainer center={[-23.665, -46.53]} zoom={12} minZoom={10} scrollWheelZoom={false} className="h-[460px] w-full md:h-[560px]" aria-label="Mapa de Santo André com os bairros citados nas proposições">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((p) => (
        <CircleMarker
          key={p.slug}
          center={[p.lat, p.lng]}
          radius={6 + Math.sqrt(p.total / max) * 16}
          pathOptions={{ color: "#113B62", weight: 2, fillColor: "#F2C230", fillOpacity: 0.85 }}
        >
          <Popup>
            <strong style={{ color: "#113B62", fontSize: 14 }}>{p.name}</strong>
            <br />
            {p.total} {p.total === 1 ? "proposição" : "proposições"} · tema mais citado: {p.top}
            <br />
            <a href={p.href}>Ver proposições do bairro</a>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
