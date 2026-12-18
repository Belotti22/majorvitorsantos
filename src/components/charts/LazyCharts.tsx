"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentProps } from "react";

function box(h: number) {
  const Skeleton = () => <div style={{ height: h }} className="w-full animate-pulse rounded-xl bg-gelo" aria-hidden="true" />;
  Skeleton.displayName = "ChartSkeleton";
  return Skeleton;
}
const Monthly = dynamic(() => import("./Charts").then((m) => m.MonthlyChart), { ssr: false, loading: box(320) });
const HBar = dynamic(() => import("./Charts").then((m) => m.HBarChart), { ssr: false, loading: box(300) });

/** Só carrega a biblioteca de gráficos quando o gráfico se aproxima da tela (economiza dados e processamento no celular). */
function WhenVisible({ h, children }: { h: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setShow(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={show ? undefined : { minHeight: h }}>{show ? children : null}</div>;
}

export function MonthlyChart(p: ComponentProps<typeof Monthly>) {
  return <WhenVisible h={320}><Monthly {...p} /></WhenVisible>;
}
export function HBarChart(p: ComponentProps<typeof HBar>) {
  return <WhenVisible h={Math.max(160, p.data.length * 34 + 20)}><HBar {...p} /></WhenVisible>;
}
