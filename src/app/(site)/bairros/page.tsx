import type { Metadata } from "next";
import Link from "next/link";
import { getRecords } from "@/lib/repo";
import { byNeighborhood } from "@/lib/stats";
import { CATEGORY_LABELS, formatDate } from "@/lib/legislative";
import { PageHero } from "@/components/ui/Section";
import { MapLoader } from "@/components/map/MapLoader";
import { AutoSubmit } from "@/components/ui/AutoSubmit";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Nos bairros",
  description: "Mapa dos bairros de Santo André citados em indicações e requerimentos do vereador Major Vitor Santos.",
  alternates: { canonical: "/bairros" },
};

export default async function BairrosPage({ searchParams }: PageProps<"/bairros">) {
  const sp = await searchParams;
  const tipo = sp.tipo === "indicacao" || sp.tipo === "requerimento" ? sp.tipo : "";
  const tema = typeof sp.tema === "string" && CATEGORY_LABELS[sp.tema] ? sp.tema : "";
  const rs = (await getRecords()).filter((r) => !r.preMandate && (r.kind === "indicacao" || r.kind === "requerimento") && (!tipo || r.kind === tipo) && (!tema || r.category === tema));
  const rows = byNeighborhood(rs);
  const topCat = (c: Record<string, number>) => CATEGORY_LABELS[Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0]] ?? "—";
  const points = rows.filter((r) => r.lat != null && r.lng != null).map((r) => ({ slug: r.slug, name: r.name, lat: r.lat!, lng: r.lng!, total: r.total, top: topCat(r.categories), href: `/atividade-legislativa?bairro=${r.slug}${tipo ? `&tipo=${tipo}` : ""}${tema ? `&tema=${tema}` : ""}` }));
  const noGeo = rows.filter((r) => r.lat == null);
  const sel = "min-h-11 w-full rounded-xl border border-linha bg-white px-3 text-[0.9rem]";
  return (
    <>
      <PageHero crumbs={[{ label: "Nos bairros" }]} eyebrow="Mapa da atuação" title="Major nos bairros" description="Bairros citados nas indicações e requerimentos do mandato. Indicações são sugestões ao Executivo; a execução depende da Prefeitura." />
      <div className="container-site py-10">
        <form id="f-bairros" method="get" className="card mb-6 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto]" aria-label="Filtrar mapa">
          <label><span className="sr-only">Tipo</span><select name="tipo" defaultValue={tipo} className={sel}><option value="">Indicações e requerimentos</option><option value="indicacao">Somente indicações</option><option value="requerimento">Somente requerimentos</option></select></label>
          <label><span className="sr-only">Tema</span><select name="tema" defaultValue={tema} className={sel}><option value="">Todos os temas</option>{Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <button className="min-h-11 rounded-full bg-azul px-5 text-[0.9rem] font-bold text-white hover:bg-azul-600">Filtrar</button>
          <AutoSubmit formId="f-bairros" />
        </form>
        <div className="card overflow-hidden"><MapLoader points={points} /></div>
        <p className="mt-3 text-[0.78rem] leading-relaxed text-cinza">Posições aproximadas (centro do bairro) obtidas no OpenStreetMap/Nominatim em {formatDate("2026-12-18")}. O mapa não mostra endereços nem dados pessoais. {noGeo.length > 0 && `${noGeo.length} bairro(s) sem coordenada verificada aparecem só na lista abaixo.`}</p>

        <section className="mt-12" aria-labelledby="lista">
          <h2 id="lista" className="mb-4 text-[1.4rem] font-extrabold text-azul">Todos os bairros ({rows.length})</h2>
          <div className="overflow-x-auto rounded-2xl border border-linha bg-white">
            <table className="w-full min-w-[560px] text-left text-[0.9rem]">
              <caption className="sr-only">Bairros citados, quantidade de proposições, tema mais citado e data mais recente</caption>
              <thead className="bg-gelo text-[0.78rem] uppercase tracking-wider text-cinza"><tr><th className="px-4 py-3">Bairro</th><th className="px-4 py-3">Proposições</th><th className="px-4 py-3">Tema mais citado</th><th className="px-4 py-3">Mais recente</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.slug} className="border-t border-linha">
                    <td className="px-4 py-2.5"><Link className="font-semibold text-azul hover:underline" href={`/atividade-legislativa?bairro=${r.slug}`}>{r.name}</Link></td>
                    <td className="px-4 py-2.5 font-bold">{r.total}</td>
                    <td className="px-4 py-2.5">{topCat(r.categories)}</td>
                    <td className="px-4 py-2.5">{formatDate(r.last)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
