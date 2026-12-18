import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { CATEGORY_LABELS, cardSummary, formatDate, recordTitle } from "@/lib/legislative";
import { NEWS_KIND_LABELS } from "@/lib/content";
import type { LegislativeRecord, NewsItem, Project } from "@/lib/types";
import { Badge, StageBadge } from "./Badge";
import { ProjectStatusBadge } from "./ProjectStatus";

export function RecordCard({ r, compact = false }: { r: LegislativeRecord; compact?: boolean }) {
  return (
    <article className="card card-link group relative flex h-full flex-col p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="eyebrow text-verde-700">{r.type}</span>
        {r.preMandate && <Badge tone="cinza">Antes do mandato</Badge>}
      </div>
      <h3 className="text-[1.02rem] font-extrabold text-azul">
        <Link href={`/atividade-legislativa/${r.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
          {recordTitle(r)}
        </Link>
      </h3>
      <p className={`mt-2 text-[0.9rem] leading-relaxed text-grafite/85 ${compact ? "line-clamp-3" : "line-clamp-4"}`}>{cardSummary(r)}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <StageBadge stage={r.stage} />
        <Badge tone="cinza">{CATEGORY_LABELS[r.category] ?? r.category}</Badge>
      </div>
      <p className="mt-3 flex items-center justify-between text-[0.76rem] text-cinza">
        <span>Protocolo: {formatDate(r.date)}{r.neighborhood ? ` · ${r.neighborhood}` : ""}</span>
        <ArrowUpRight className="size-4 text-azul opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
      </p>
    </article>
  );
}

export function NewsCard({ n, highlight = false }: { n: NewsItem; highlight?: boolean }) {
  const external = n.kind !== "comunicado" || n.url.startsWith("http");
  return (
    <article className={`card card-link group relative flex h-full flex-col p-6 ${highlight ? "md:p-8" : ""}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className={`eyebrow ${n.kind === "imprensa" ? "text-azul" : n.kind === "mandato" ? "text-verde-700" : "text-[#8a6a00]"}`}>{NEWS_KIND_LABELS[n.kind]}</span>
        <time className="text-[0.76rem] text-cinza" dateTime={n.date}>{formatDate(n.date)}</time>
      </div>
      <h3 className={`font-extrabold leading-snug text-azul ${highlight ? "text-[1.35rem]" : "text-[1.05rem]"}`}>
        <Link href={`/noticias/${n.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">{n.title}</Link>
      </h3>
      <p className="mt-3 line-clamp-3 text-[0.9rem] leading-relaxed text-grafite/80">{n.summary}</p>
      <p className="mt-auto flex items-center gap-1.5 pt-5 text-[0.78rem] font-semibold text-cinza">
        {external && <ExternalLink className="size-3.5" aria-hidden="true" />}
        {n.outlet}
      </p>
    </article>
  );
}

export function ProjectCard({ p }: { p: Project }) {
  return (
    <article className="card card-link group relative flex h-full flex-col overflow-hidden">
      <div className="malha relative h-36 overflow-hidden bg-azul">
        {p.image ? (
          <Image src={p.image.src} alt={p.image.alt} fill className="object-cover" sizes="(min-width: 1024px) 25vw, 100vw" />
        ) : (
          <div className="absolute inset-0 flex items-end p-5">
            <span className="display line-clamp-3 text-[1.55rem] leading-[1.02] text-white/95">{p.title}</span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-amarelo" aria-hidden="true" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          <ProjectStatusBadge status={p.status} />
          <Badge tone="cinza">{CATEGORY_LABELS[p.category] ?? p.category}</Badge>
        </div>
        <h3 className="text-[1.08rem] font-extrabold text-azul">
          <Link href={`/projetos/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">{p.title}</Link>
        </h3>
        <p className="mt-2 text-[0.9rem] leading-relaxed text-grafite/80">{p.summary}</p>
        <p className="mt-auto pt-4 text-[0.8rem] font-bold text-verde-700">Ver iniciativa →</p>
      </div>
    </article>
  );
}
