import type { Metadata } from "next";
import Link from "next/link";
import { getNews } from "@/lib/repo";
import { NEWS_CATEGORY_LABELS, NEWS_KIND_LABELS } from "@/lib/content";
import { PageHero } from "@/components/ui/Section";
import { NewsCard } from "@/components/ui/Cards";
import { AutoSubmit } from "@/components/ui/AutoSubmit";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Notícias",
  description: "Notícias do mandato, matérias da imprensa e atualizações legislativas do vereador Major Vitor Santos, com resumo próprio e link para a fonte original.",
  alternates: { canonical: "/noticias" },
};

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default async function NewsPage({ searchParams }: PageProps<"/noticias">) {
  const sp = await searchParams;
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const tipo = one("tipo"), tema = one("tema"), veiculo = one("veiculo"), q = one("q").slice(0, 80);
  const all = await getNews();
  const outlets = [...new Set(all.map((n) => n.outlet))].sort();
  const list = all.filter((n) => (!tipo || n.kind === tipo) && (!tema || n.category === tema) && (!veiculo || n.outlet === veiculo) && (!q || norm(`${n.title} ${n.summary}`).includes(norm(q))));
  const sel = "min-h-11 w-full rounded-xl border border-linha bg-white px-3 text-[0.9rem]";
  return (
    <>
      <PageHero crumbs={[{ label: "Notícias" }]} eyebrow="Notícias e imprensa" title="Notícias" description="Resumos próprios e objetivos, sempre com link para a publicação original. Conteúdo de campanha eleitoral não é publicado neste portal institucional." />
      <div className="container-site py-10">
        <form id="f-news" method="get" className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" role="search" aria-label="Filtrar notícias">
          <label className="block"><span className="sr-only">Palavra-chave</span><input name="q" defaultValue={q} placeholder="Buscar por palavra-chave" className={sel} /></label>
          <label className="block"><span className="sr-only">Tipo</span>
            <select name="tipo" defaultValue={tipo} className={sel}><option value="">Todos os tipos</option>{Object.entries(NEWS_KIND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
          <label className="block"><span className="sr-only">Tema</span>
            <select name="tema" defaultValue={tema} className={sel}><option value="">Todos os temas</option>{Object.entries(NEWS_CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
          <label className="block"><span className="sr-only">Veículo</span>
            <select name="veiculo" defaultValue={veiculo} className={sel}><option value="">Todos os veículos</option>{outlets.map((o) => <option key={o} value={o}>{o}</option>)}</select>
          </label>
          <button className="min-h-11 rounded-full bg-azul px-5 text-[0.9rem] font-bold text-white hover:bg-azul-600">Filtrar</button>
          <AutoSubmit formId="f-news" />
        </form>
        <p className="mt-6 text-[0.85rem] text-cinza" role="status">{list.length} {list.length === 1 ? "publicação" : "publicações"}{(tipo || tema || veiculo || q) && <> · <Link href="/noticias" className="font-semibold text-azul hover:underline">limpar filtros</Link></>}</p>
        {list.length ? (
          <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{list.map((n, i) => <NewsCard key={n.slug} n={n} highlight={i === 0 && !tipo && !q} />)}</div>
        ) : (
          <p className="mt-6 rounded-xl bg-gelo p-8 text-center text-cinza">Nenhuma publicação encontrada com esses filtros.</p>
        )}
      </div>
    </>
  );
}
