import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { getRecords } from "@/lib/repo";
import { authorship, byCategory, byMonth, byNeighborhood, byStage, computeIndicators } from "@/lib/stats";
import { DATA_SOURCE_URL, DATA_VERIFIED_AT, formatDate } from "@/lib/legislative";
import { PageHero, SectionHeading } from "@/components/ui/Section";
import { HBarChart, MonthlyChart } from "@/components/charts/LazyCharts";
import type { MonthRow } from "@/components/charts/Charts";
import { buttonClass } from "@/components/ui/Button";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Mandato em números",
  description: "Indicadores do mandato do vereador Major Vitor Santos calculados a partir das proposições oficiais da Câmara Municipal de Santo André.",
  alternates: { canonical: "/mandato-em-numeros" },
};

const PERIODS = [
  { v: "mandato", label: "Mandato (2025–hoje)" },
  { v: "2025", label: "2025" },
  { v: "2026", label: "2026" },
  { v: "todos", label: "Todo o histórico (desde 2023)" },
];

export default async function NumbersPage({ searchParams }: PageProps<"/mandato-em-numeros">) {
  const sp = await searchParams;
  const periodo = PERIODS.some((p) => p.v === sp.periodo) ? String(sp.periodo) : "mandato";
  const all = await getRecords();
  const rs = all.filter((r) => (periodo === "todos" ? true : periodo === "mandato" ? !r.preMandate : r.date.startsWith(periodo)));
  const ind = computeIndicators(rs);
  const months: MonthRow[] = byMonth(rs).map((m) => {
    const row = m as Record<string, number | string>;
    const n = (k: string) => Number(row[k] ?? 0);
    const req = n("requerimento");
    return { month: String(row.month), indicacao: n("indicacao"), requerimento: req, projeto_lei: n("projeto_lei"), outros: n("total") - n("indicacao") - req - n("projeto_lei"), total: n("total") };
  });
  const cats = byCategory(rs);
  const stages = byStage(rs);
  const bairros = byNeighborhood(rs.filter((r) => r.kind === "indicacao" || r.kind === "requerimento")).slice(0, 12);
  const auth = authorship(rs);
  const csvQuery = periodo === "todos" ? "?periodo=todos" : periodo === "mandato" ? "" : `?ano=${periodo}`;

  return (
    <>
      <PageHero
        crumbs={[{ label: "Mandato em números" }]}
        eyebrow="Painel de dados"
        title="Mandato em números"
        description="Todos os números desta página são calculados automaticamente a partir das proposições registradas no sistema oficial da Câmara. Nada é digitado à mão."
      />

      <div className="container-site py-10">
        <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Período" className="flex flex-wrap gap-2">
            {PERIODS.map((p) => (
              <Link
                key={p.v}
                href={p.v === "mandato" ? "/mandato-em-numeros" : `/mandato-em-numeros?periodo=${p.v}`}
                aria-current={periodo === p.v ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-4 text-[0.85rem] font-semibold ring-1 ring-inset transition-colors ${periodo === p.v ? "bg-azul text-white ring-azul" : "bg-white text-azul ring-linha hover:bg-gelo"}`}
                scroll={false}
              >
                {p.label}
              </Link>
            ))}
          </nav>
          <a href={`/api/dados/proposicoes.csv${csvQuery}`} className={buttonClass("outline")} download>
            <Download className="size-4" aria-hidden="true" /> Baixar dados (CSV)
          </a>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
          {ind.map((i) => (
            <li key={i.key} className="card p-5">
              <Link href={i.href} className="group block">
                <span className="display block text-[2.6rem] leading-none text-azul">{i.value.toLocaleString("pt-BR")}</span>
                <span className="mt-2 block text-[0.88rem] font-bold text-grafite group-hover:underline">{i.label}</span>
                <span className="mt-1 block text-[0.75rem] leading-snug text-cinza">{i.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[0.78rem] text-cinza">{rs.length.toLocaleString("pt-BR")} registros no período · Fonte: SPL Online da Câmara Municipal de Santo André, verificado em {formatDate(DATA_VERIFIED_AT)}.</p>

        <section className="mt-14" aria-labelledby="evolucao">
          <SectionHeading id="evolucao" eyebrow="Evolução" title="Proposições protocoladas por mês" />
          <div className="card p-4 md:p-6">
            <MonthlyChart data={months} />
            <details className="mt-4 text-[0.85rem]">
              <summary className="cursor-pointer font-semibold text-azul">Ver dados em tabela</summary>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left">
                  <caption className="sr-only">Proposições por mês e tipo</caption>
                  <thead className="text-cinza"><tr><th className="py-2">Mês</th><th>Indicações</th><th>Requerimentos</th><th>Projetos de lei</th><th>Outros</th><th>Total</th></tr></thead>
                  <tbody>
                    {months.map((m) => (
                      <tr key={m.month} className="border-t border-linha"><td className="py-1.5">{m.month}</td><td>{m.indicacao}</td><td>{m.requerimento}</td><td>{m.projeto_lei}</td><td>{m.outros}</td><td className="font-bold">{m.total}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </section>

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="temas" className="card p-6">
            <h2 id="temas" className="mb-4 text-[1.2rem] font-extrabold text-azul">Por tema</h2>
            <HBarChart data={cats} label="Proposições por tema" />
          </section>
          <section aria-labelledby="situacao" className="card p-6">
            <h2 id="situacao" className="mb-4 text-[1.2rem] font-extrabold text-azul">Por situação</h2>
            <HBarChart data={stages} color="verde" label="Proposições por situação" />
          </section>
          <section aria-labelledby="bairros" className="card p-6">
            <h2 id="bairros" className="mb-1 text-[1.2rem] font-extrabold text-azul">Bairros mais citados</h2>
            <p className="mb-4 text-[0.8rem] text-cinza">Indicações e requerimentos com bairro identificado na ementa.</p>
            <HBarChart data={bairros.map((b) => ({ label: b.name, value: b.total }))} label="Bairros mais citados em indicações e requerimentos" />
            <Link href="/bairros" className="mt-3 inline-block text-[0.85rem] font-bold text-verde-700 hover:underline">Ver mapa completo →</Link>
          </section>
          <section aria-labelledby="autoria" className="card p-6">
            <h2 id="autoria" className="mb-4 text-[1.2rem] font-extrabold text-azul">Autoria</h2>
            <ul className="space-y-4">
              {auth.map((a) => {
                const pct = rs.length ? Math.round((a.value / rs.length) * 100) : 0;
                return (
                  <li key={a.key}>
                    <div className="flex justify-between text-[0.9rem]"><span className="font-semibold">{a.label}</span><span className="font-bold text-azul">{a.value} · {pct}%</span></div>
                    <div className="mt-1.5 h-3 rounded-full bg-gelo"><div className={`h-3 rounded-full ${a.key === "individual" ? "bg-azul" : "bg-verde"}`} style={{ width: `${pct}%` }} /></div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-[0.8rem] leading-relaxed text-cinza">Autoria coletiva inclui proposições assinadas com outros vereadores, como requerimentos de inclusão na pauta e substitutivos de comissão.</p>
          </section>
        </div>

        <section id="metodologia" className="mt-14 rounded-2xl border border-linha bg-white p-6 md:p-8" aria-labelledby="metodo">
          <h2 id="metodo" className="text-[1.3rem] font-extrabold text-azul">Metodologia</h2>
          <ul className="mt-4 space-y-2 text-[0.92rem] leading-relaxed text-grafite/90">
            <li className="marcador">Base: exportação oficial da produção do autor no SPL Online (<a className="text-azul underline" href={DATA_SOURCE_URL} target="_blank" rel="noopener noreferrer">consulta por autor</a>), verificada em {formatDate(DATA_VERIFIED_AT)}.</li>
            <li className="marcador">O período padrão considera o mandato iniciado em 01/01/2025. Proposições de 2023 e 2024 foram protocoladas antes da posse e aparecem só em &quot;Todo o histórico&quot;.</li>
            <li className="marcador">&quot;Leis&quot; contam apenas projetos cuja tramitação oficial registra sanção ou promulgação, incluindo coautorias.</li>
            <li className="marcador">Temas e bairros são classificados por regras sobre o texto da ementa e podem ser revisados pela equipe. Coordenadas de bairros são aproximadas.</li>
            <li className="marcador">Não há, nas fontes consultadas, dados comprovados de emendas impositivas ou recursos destinados; por isso o painel não exibe valores financeiros.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
