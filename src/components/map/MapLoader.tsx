"use client";
import dynamic from "next/dynamic";
import type { MapPoint } from "./NeighborhoodMap";

const Map = dynamic(() => import("./NeighborhoodMap"), {
  ssr: false,
  loading: () => <div className="flex h-[460px] items-center justify-center bg-gelo text-cinza md:h-[560px]">Carregando mapa…</div>,
});

export function MapLoader({ points }: { points: MapPoint[] }) {
  return <Map points={points} />;
}
