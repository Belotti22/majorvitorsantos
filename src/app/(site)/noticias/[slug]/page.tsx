import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getNews, getRecords } from "@/lib/repo";
import { NEWS_CATEGORY_LABELS, NEWS_KIND_LABELS } from "@/lib/content";
import { formatDate } from "@/lib/legislative";
import { PageHero } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";
import { NewsCard, RecordCard } from "@/components/ui/Cards";
import { ButtonLink } from "@/components/ui/Button";
import { ShareBar } from "@/components/ui/ShareBar";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getNews()).map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: PageProps<"/noticias/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const n = (await getNews()).find((x) => x.slug === slug);
  if (!n) return { title: "Notícia não encontrada" };
  return { title: n.title, description: n.summary, alternates: { canonical: `/noticias/${n.slug}` }, openGraph: { type: "article", title: n.title, description: n.summary } };
}

export default async function NewsItemPage({ params }: PageProps<"/noticias/[slug]">) {
  const { slug } = await params;
  const all = await getNews();
  const n = all.find((x) => x.slug === slug);
  if (!n) notFound();
  const recs = n.relatedRecordIds?.length ? (await getRecords()).filter((r) => n.relatedRecordIds!.includes(r.id)) : [];
  const more = all.filter((x) => x.slug !== n.slug).slice(0, 3);
  const jsonLd = { "@context": "https://schema.org", "@type": "NewsArticle", headline: n.title, datePublished: n.date, abstract: n.summary, isBasedOn: n.url, publisher: { "@type": "Organization", name: n.outlet } };
  return (
    <>
      <PageHero crumbs={[{ label: "Notícias", href: "/noticias" }, { label: n.title }]} eyebrow={NEWS_KIND_LABELS[n.kind]} title={n.title}>
        <p className="mt-4 text-[0.9rem] text-white/75"><time dateTime={n.date}>{formatDate(n.date)}</time> · {n.outlet}</p>
      </PageHero>
      <div className="container-site grid gap-10 py-12 lg:grid-cols-[1fr_320px]">
        <article className="max-w-3xl">
          <div className="mb-4 flex flex-wrap gap-2"><Badge tone="cinza">{NEWS_CATEGORY_LABELS[n.category] ?? n.category}</Badge></div>
          <h2 className="eyebrow mb-3 text-verde-700">Resumo</h2>
          <p className="text-[1.1rem] leading-relaxed text-grafite">{n.summary}</p>
          <p className="mt-6 text-[0.85rem] leading-relaxed text-cinza">Resumo elaborado pela equipe do portal. Para o conteúdo integral, consulte a publicação original.</p>
          <div className="mt-6"><ButtonLink href={n.url} external variant="solid"><ExternalLink className="size-4" aria-hidden="true" /> Ler na fonte original</ButtonLink></div>
        </article>
        <aside><div className="card p-6"><h2 className="mb-3 text-[1rem] font-extrabold text-azul">Compartilhar</h2><ShareBar title={n.title} path={`/noticias/${n.slug}`} /></div></aside>
      </div>
      {recs.length > 0 && (
        <section className="bg-gelo py-12"><div className="container-site"><h2 className="mb-6 text-[1.4rem] font-extrabold text-azul">Proposições citadas</h2><div className="grid gap-5 md:grid-cols-3">{recs.map((r) => <RecordCard key={r.id} r={r} compact />)}</div></div></section>
      )}
      <section className="py-12"><div className="container-site"><div className="mb-6 flex items-end justify-between"><h2 className="text-[1.4rem] font-extrabold text-azul">Outras notícias</h2><Link href="/noticias" className="text-[0.9rem] font-bold text-verde-700 hover:underline">Ver todas →</Link></div><div className="grid gap-5 md:grid-cols-3">{more.map((x) => <NewsCard key={x.slug} n={x} />)}</div></div></section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
