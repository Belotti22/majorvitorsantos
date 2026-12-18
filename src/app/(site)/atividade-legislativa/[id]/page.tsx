import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, FileText, Info } from "lucide-react";
import { getRecordById, getRecords } from "@/lib/repo";
import { CATEGORY_LABELS, KIND_LABELS, NOT_FOUND, formatDate, plainLanguage, readableSummary, recordTitle } from "@/lib/legislative";
import { PageHero } from "@/components/ui/Section";
import { Badge, StageBadge } from "@/components/ui/Badge";
import { RecordCard } from "@/components/ui/Cards";
import { ShareBar } from "@/components/ui/ShareBar";
import { ButtonLink } from "@/components/ui/Button";

export const revalidate = 3600;

export async function generateStaticParams() {
  // Pré-gera as proposições do mandato mais recentes; as demais são geradas sob demanda.
  const rs = await getRecords();
  return rs.slice(0, 200).map((r) => ({ id: String(r.id) }));
}

export async function generateMetadata({ params }: PageProps<"/atividade-legislativa/[id]">): Promise<Metadata> {
  const { id } = await params;
  const r = await getRecordById(Number(id));
  if (!r) return { title: "Proposição não encontrada" };
  const title = recordTitle(r);
  const description = readableSummary(r.summary).slice(0, 180);
  return { title, description, alternates: { canonical: `/atividade-legislativa/${r.id}` }, openGraph: { title, description } };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-linha py-3 sm:grid-cols-[200px_1fr] sm:gap-4">
      <dt className="text-[0.8rem] font-bold uppercase tracking-wider text-cinza">{label}</dt>
      <dd className="text-[0.95rem] text-grafite">{children}</dd>
    </div>
  );
}

const nf = <span className="text-cinza italic">{NOT_FOUND}</span>;

export default async function RecordPage({ params }: PageProps<"/atividade-legislativa/[id]">) {
  const { id } = await params;
  const r = await getRecordById(Number(id));
  if (!r) notFound();
  const all = await getRecords();
  const related = all
    .filter((x) => x.id !== r.id && !x.preMandate && (x.category === r.category || (r.neighborhoodSlug && x.neighborhoodSlug === r.neighborhoodSlug)))
    .slice(0, 3);
  const title = recordTitle(r);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Legislation",
    name: title,
    legislationIdentifier: `${r.typeOfficial} ${r.number ?? ""}/${r.year}`.trim(),
    abstract: readableSummary(r.summary),
    dateCreated: r.date,
    legislationJurisdiction: "Santo André, SP, Brasil",
    author: r.authors.map((a) => ({ "@type": "Person", name: a })),
    url: r.sourceUrl,
  };

  return (
    <>
      <PageHero
        crumbs={[{ label: "Atividade legislativa", href: "/atividade-legislativa" }, { label: title }]}
        eyebrow={KIND_LABELS[r.kind] ?? r.type}
        title={title}
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <StageBadge stage={r.stage} />
          <Badge tone="cinza">{CATEGORY_LABELS[r.category] ?? r.category}</Badge>
          <Badge tone="cinza">{r.authorship === "individual" ? "Autoria individual" : "Autoria coletiva"}</Badge>
          {r.preMandate && <Badge tone="amarelo">Apresentada antes do mandato</Badge>}
        </div>
      </PageHero>

      <div className="container-site grid gap-10 py-12 lg:grid-cols-[1fr_340px]">
        <article>
          <section aria-labelledby="ementa" className="card p-6 md:p-8">
            <h2 id="ementa" className="eyebrow mb-3 text-verde-700">Ementa oficial</h2>
            <p className="text-[1.05rem] leading-relaxed text-grafite">{readableSummary(r.summary)}</p>
            <div className="mt-6 rounded-xl bg-gelo p-5">
              <h3 className="mb-2 flex items-center gap-2 text-[0.9rem] font-extrabold text-azul">
                <Info className="size-4" aria-hidden="true" /> Em linguagem simples
              </h3>
              <p className="text-[0.95rem] leading-relaxed text-grafite/90">{plainLanguage(r)}</p>
              <p className="mt-2 text-[0.75rem] text-cinza">Descrição gerada a partir da ementa oficial, sem acréscimo de informações.</p>
            </div>
            {r.stageNote && (
              <div className="mt-6 border-l-4 border-amarelo bg-amarelo-100/60 p-5">
                <h3 className="mb-1 text-[0.9rem] font-extrabold text-azul">Andamento verificado na tramitação</h3>
                <p className="text-[0.95rem] leading-relaxed text-grafite">{r.stageNote}</p>
                {r.law && <p className="mt-2 text-[0.95rem] font-bold text-verde-700">{r.law}{r.lawDate ? ` · ${formatDate(r.lawDate)}` : ""}</p>}
              </div>
            )}
          </section>

          <section aria-labelledby="dados" className="mt-8">
            <h2 id="dados" className="mb-2 text-[1.3rem] font-extrabold text-azul">Dados da proposição</h2>
            <dl>
              <Row label="Tipo oficial">{r.typeOfficial}</Row>
              <Row label="Número / ano">{r.number ? `${r.number}/${r.year}` : nf}</Row>
              <Row label="Processo">{r.process || nf}</Row>
              <Row label="Protocolo">{r.protocol || nf}</Row>
              <Row label="Data de protocolo">{formatDate(r.date)}</Row>
              <Row label="Autoria">
                <ul className="flex flex-wrap gap-1.5">
                  {r.authors.map((a) => (
                    <li key={a} className={`rounded-full px-2.5 py-0.5 text-[0.82rem] ${/major vitor/i.test(a) ? "bg-azul text-white" : "bg-gelo text-grafite"}`}>{a}</li>
                  ))}
                </ul>
              </Row>
              <Row label="Tema">{CATEGORY_LABELS[r.category] ?? r.category}</Row>
              <Row label="Bairro citado">{r.neighborhood ? <Link className="font-semibold text-azul underline-offset-2 hover:underline" href={`/atividade-legislativa?bairro=${r.neighborhoodSlug}`}>{r.neighborhood}</Link> : <span className="text-cinza">Não se aplica ou não citado na ementa</span>}</Row>
              <Row label="Situação oficial">{r.situation}</Row>
              <Row label="Fase atual">{r.phase || nf}</Row>
              <Row label="Setor">{r.sector || nf}</Row>
              <Row label="Última verificação">{formatDate(r.verifiedAt)}</Row>
            </dl>
          </section>

          {r.kind === "indicacao" && (
            <p className="mt-6 rounded-xl border border-linha bg-white p-5 text-[0.9rem] leading-relaxed text-cinza">
              <strong className="text-grafite">Importante:</strong> a indicação é uma sugestão formal do vereador ao Poder Executivo. A decisão de executar a obra ou o serviço cabe à Prefeitura; o portal não atribui ao vereador a execução de ações do Executivo.
            </p>
          )}
        </article>

        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-4 text-[1rem] font-extrabold text-azul">Fonte oficial</h2>
            <ButtonLink href={r.sourceUrl} external variant="solid" className="w-full">
              <ExternalLink className="size-4" aria-hidden="true" /> Ver no SPL da Câmara
            </ButtonLink>
            <p className="mt-3 flex items-start gap-2 text-[0.8rem] leading-relaxed text-cinza">
              <FileText className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              O texto integral (PDF) e a tramitação completa estão na página oficial da proposição, no botão &quot;Visualizar em tabela&quot;.
            </p>
          </div>
          <div className="card p-6">
            <h2 className="mb-4 text-[1rem] font-extrabold text-azul">Compartilhar</h2>
            <ShareBar title={title} path={`/atividade-legislativa/${r.id}`} />
          </div>
          <div className="card p-6 text-[0.85rem] leading-relaxed text-cinza">
            Encontrou um erro? <Link href="/transparencia#correcoes" className="font-bold text-azul hover:underline">Solicite uma correção</Link>.
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="bg-gelo py-12 print:hidden" aria-labelledby="relacionadas">
          <div className="container-site">
            <h2 id="relacionadas" className="mb-6 text-[1.4rem] font-extrabold text-azul">Proposições relacionadas</h2>
            <div className="grid gap-5 md:grid-cols-3">{related.map((x) => <RecordCard key={x.id} r={x} compact />)}</div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
