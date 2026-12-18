import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getNews, getProject, getProjectRecords, getProjects } from "@/lib/repo";
import { CATEGORY_LABELS, formatDate } from "@/lib/legislative";
import { PageHero } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";
import { ProjectStatusBadge } from "@/components/ui/ProjectStatus";
import { NewsCard, RecordCard } from "@/components/ui/Cards";
import { ShareBar } from "@/components/ui/ShareBar";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projetos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return { title: "Iniciativa não encontrada" };
  return { title: p.title, description: p.summary, alternates: { canonical: `/projetos/${p.slug}` } };
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <section className="border-b border-linha py-6">
      <h2 className="mb-2 text-[1.1rem] font-extrabold text-azul">{title}</h2>
      <div className="text-[0.98rem] leading-relaxed text-grafite/90">{children}</div>
    </section>
  );
}

export default async function ProjectPage({ params }: PageProps<"/projetos/[slug]">) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) notFound();
  const [recs, news] = await Promise.all([getProjectRecords(p), getNews()]);
  const relNews = news.filter((n) => p.newsSlugs.includes(n.slug) || n.relatedProjects?.includes(p.slug));
  const shownRecs = recs.slice(0, 9);

  return (
    <>
      <PageHero crumbs={[{ label: "Iniciativas", href: "/projetos" }, { label: p.title }]} eyebrow={CATEGORY_LABELS[p.category] ?? p.category} title={p.title} description={p.summary}>
        <div className="mt-5 flex flex-wrap gap-2"><ProjectStatusBadge status={p.status} /></div>
      </PageHero>

      <div className="container-site grid gap-10 py-12 lg:grid-cols-[1fr_340px]">
        <article>
          <div className="rounded-xl border-l-4 border-amarelo bg-amarelo-100/60 p-5">
            <p className="text-[0.8rem] font-bold uppercase tracking-wider text-cinza">Situação atual</p>
            <p className="mt-1 text-[1rem] font-semibold text-grafite">{p.statusNote}</p>
          </div>
          <Block title="Contexto">{p.context}</Block>
          <Block title="Problema identificado">{p.problem}</Block>
          <Block title="Objetivo">{p.objective}</Block>
          <Block title="Proposta">{p.proposal}</Block>
          <Block title="Papel do vereador e dos demais órgãos">{p.role}</Block>
          <Block title="Resultados comprovados">{p.results}</Block>

          {p.timeline.length > 0 && (
            <section className="py-6" aria-labelledby="linha">
              <h2 id="linha" className="mb-4 text-[1.1rem] font-extrabold text-azul">Linha do tempo</h2>
              <ol className="relative space-y-5 border-l-2 border-linha pl-6">
                {p.timeline.map((t, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[31px] top-1 size-3 bg-amarelo" aria-hidden="true" />
                    <time className="text-[0.8rem] font-bold text-verde-700" dateTime={t.date}>{formatDate(t.date)}</time>
                    <p className="text-[0.95rem] text-grafite">{t.label}</p>
                    {t.source && <a href={t.source} target="_blank" rel="noopener noreferrer" className="text-[0.78rem] text-azul underline-offset-2 hover:underline">Fonte</a>}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </article>

        <aside className="space-y-6">
          {p.organs.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-3 text-[1rem] font-extrabold text-azul">Órgãos envolvidos</h2>
              <ul className="flex flex-wrap gap-2">{p.organs.map((o) => <li key={o}><Badge tone="cinza">{o}</Badge></li>)}</ul>
            </div>
          )}
          {p.documents.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-3 text-[1rem] font-extrabold text-azul">Documentos e fontes</h2>
              <ul className="space-y-2">
                {p.documents.map((d) => (
                  <li key={d.url}><a href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 text-[0.88rem] font-semibold text-azul hover:underline"><ExternalLink className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{d.label}</a></li>
                ))}
              </ul>
            </div>
          )}
          <div className="card p-6"><h2 className="mb-3 text-[1rem] font-extrabold text-azul">Compartilhar</h2><ShareBar title={p.title} path={`/projetos/${p.slug}`} /></div>
        </aside>
      </div>

      {shownRecs.length > 0 && (
        <section className="bg-gelo py-12" aria-labelledby="props">
          <div className="container-site">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <h2 id="props" className="text-[1.4rem] font-extrabold text-azul">Proposições relacionadas ({recs.length})</h2>
              {recs.length > shownRecs.length && <Link href={`/atividade-legislativa?tema=${p.category}`} className="text-[0.9rem] font-bold text-verde-700 hover:underline">Ver todas no tema →</Link>}
            </div>
            <div className="grid gap-5 md:grid-cols-3">{shownRecs.map((r) => <RecordCard key={r.id} r={r} compact />)}</div>
          </div>
        </section>
      )}
      {relNews.length > 0 && (
        <section className="py-12" aria-labelledby="nots">
          <div className="container-site">
            <h2 id="nots" className="mb-6 text-[1.4rem] font-extrabold text-azul">Na imprensa e no mandato</h2>
            <div className="grid gap-5 md:grid-cols-3">{relNews.map((n) => <NewsCard key={n.slug} n={n} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
