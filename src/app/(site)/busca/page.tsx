import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getNews, getProjects, getRecords } from "@/lib/repo";
import { applyFilters } from "@/lib/filters";
import { NAV } from "@/components/layout/nav";
import { PageHero } from "@/components/ui/Section";
import { NewsCard, ProjectCard, RecordCard } from "@/components/ui/Cards";

export const metadata: Metadata = { title: "Busca", robots: { index: false }, alternates: { canonical: "/busca" } };

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default async function SearchPage({ searchParams }: PageProps<"/busca">) {
  const sp = await searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 100);
  const terms = norm(q).split(/\s+/).filter((t) => t.length > 1);
  const match = (s: string) => terms.length > 0 && terms.every((t) => norm(s).includes(t));
  const [records, news, projects] = q ? await Promise.all([getRecords(), getNews(), getProjects()]) : [[], [], []];
  const recs = q ? applyFilters(records, { q, periodo: "todos" }) : [];
  const nws = news.filter((n) => match(`${n.title} ${n.summary} ${n.outlet}`));
  const prj = projects.filter((p) => match(`${p.title} ${p.summary} ${p.context}`));
  const pages = NAV.filter((n) => match(n.label));
  const total = recs.length + nws.length + prj.length + pages.length;
  return (
    <>
      <PageHero crumbs={[{ label: "Busca" }]} eyebrow="Buscar no portal" title="Busca">
        <form method="get" role="search" className="mt-6 flex max-w-2xl gap-2">
          <label htmlFor="q" className="sr-only">Termo de busca</label>
          <input id="q" name="q" defaultValue={q} placeholder="Ex.: iluminação, GCM, Vila Luzita, 58/2026" className="min-h-12 flex-1 rounded-full border-0 px-5 text-grafite outline-none focus:ring-4 focus:ring-amarelo" />
          <button className="inline-flex min-h-12 items-center gap-2 rounded-full bg-amarelo px-6 font-bold text-azul"><Search className="size-4" aria-hidden="true" /> Buscar</button>
        </form>
      </PageHero>
      <div className="container-site py-10">
        {!q ? (
          <p className="text-cinza">Digite um termo para buscar em proposições, iniciativas, notícias e páginas.</p>
        ) : (
          <>
            <p role="status" className="mb-8 text-[0.95rem] text-grafite">{total} resultado(s) para <strong>&quot;{q}&quot;</strong></p>
            {pages.length > 0 && <section className="mb-10"><h2 className="mb-3 text-[1.2rem] font-extrabold text-azul">Páginas</h2><ul className="flex flex-wrap gap-2">{pages.map((p) => <li key={p.href}><Link href={p.href} className="inline-flex min-h-11 items-center rounded-full bg-gelo px-4 font-semibold text-azul hover:bg-azul-100">{p.label}</Link></li>)}</ul></section>}
            {prj.length > 0 && <section className="mb-10"><h2 className="mb-4 text-[1.2rem] font-extrabold text-azul">Iniciativas ({prj.length})</h2><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">{prj.map((p) => <ProjectCard key={p.slug} p={p} />)}</div></section>}
            {nws.length > 0 && <section className="mb-10"><h2 className="mb-4 text-[1.2rem] font-extrabold text-azul">Notícias ({nws.length})</h2><div className="grid gap-5 md:grid-cols-3">{nws.map((n) => <NewsCard key={n.slug} n={n} />)}</div></section>}
            {recs.length > 0 && (
              <section>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-2"><h2 className="text-[1.2rem] font-extrabold text-azul">Proposições ({recs.length})</h2>{recs.length > 12 && <Link href={`/atividade-legislativa?q=${encodeURIComponent(q)}&periodo=todos`} className="font-bold text-verde-700 hover:underline">Ver todas com filtros →</Link>}</div>
                <div className="grid gap-5 md:grid-cols-3">{recs.slice(0, 12).map((r) => <RecordCard key={r.id} r={r} compact />)}</div>
              </section>
            )}
            {total === 0 && <p className="rounded-xl bg-gelo p-8 text-center text-cinza">Nada encontrado. Tente outro termo ou use os <Link href="/atividade-legislativa" className="font-bold text-azul underline">filtros da atividade legislativa</Link>.</p>}
          </>
        )}
      </div>
    </>
  );
}
