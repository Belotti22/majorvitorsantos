import type { Metadata } from "next";
import Link from "next/link";
import { Download, LayoutGrid, List, Search } from "lucide-react";
import { getRecords } from "@/lib/repo";
import { applyFilters, parseFilters, toQuery } from "@/lib/filters";
import { CATEGORY_LABELS, DATA_SOURCE_URL, KIND_LABELS, STAGE_LABELS, formatDate, readableSummary, recordTitle } from "@/lib/legislative";
import { PageHero } from "@/components/ui/Section";
import { RecordCard } from "@/components/ui/Cards";
import { StageBadge } from "@/components/ui/Badge";
import { AutoSubmit } from "@/components/ui/AutoSubmit";
import { buttonClass } from "@/components/ui/Button";
import { SITE } from "@/lib/content";

export const metadata: Metadata = {
  title: "Central de atividade legislativa",
  description: "Consulte todos os projetos de lei, indicações, requerimentos, moções e emendas do vereador Major Vitor Santos, com filtros e link para a fonte oficial.",
  alternates: { canonical: "/atividade-legislativa" },
};

const PER_PAGE = 24;
const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export default async function Page({ searchParams }: PageProps<"/atividade-legislativa">) {
  const f = parseFilters(await searchParams);
  const all = await getRecords();
  const filtered = applyFilters(all, f);
  const page = Math.max(1, Number(f.pagina) || 1);
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const items = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const vista = f.vista === "lista" ? "lista" : "cards";
  const years = [...new Set(all.map((r) => r.date.slice(0, 4)))].sort().reverse();
  const bairros = [...new Map(all.filter((r) => r.neighborhoodSlug).map((r) => [r.neighborhoodSlug!, r.neighborhood!])).entries()].sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));
  const kinds = Object.keys(KIND_LABELS).filter((k) => all.some((r) => r.kind === k));
  const active = Object.entries(f).filter(([k, v]) => v && !["pagina", "vista", "ordem"].includes(k)).length;

  const select = "h-11 w-full rounded-lg border border-linha bg-white px-3 text-[0.88rem] text-grafite focus:border-azul";
  const label = "mb-1 block text-[0.72rem] font-bold uppercase tracking-wider text-cinza";

  return (
    <>
      <PageHero
        crumbs={[{ label: "Atividade legislativa" }]}
        eyebrow="Central legislativa"
        title="Atividade legislativa"
        description={<>Todas as proposições em que o vereador aparece como autor ou coautor no sistema oficial da Câmara. Cada registro traz a situação oficial e o link para o processo. Base verificada em {formatDate(SITE.updatedAt)}.</>}
      />
      <div className="container-site py-10 md:py-12">
        <form id="filtros" method="get" action="/atividade-legislativa" className="card p-4 md:p-6" role="search" aria-label="Filtrar proposições">
          <AutoSubmit formId="filtros" />
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <div>
              <label htmlFor="q" className={label}>Palavra-chave</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cinza" aria-hidden="true" />
                <input id="q" name="q" defaultValue={f.q} placeholder="Ex.: policiamento, poda, Vila Assunção, escola" className={`${select} pl-9`} />
              </div>
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className={buttonClass("solid")}>Filtrar</button>
              {active > 0 && <Link href="/atividade-legislativa" className={buttonClass("outline")}>Limpar</Link>}
            </div>
          </div>
          <details className="group mt-4" open={active > 0 ? true : undefined}>
            <summary className="cursor-pointer list-none text-[0.85rem] font-bold text-azul marker:hidden">
              <span className="underline underline-offset-4">Mais filtros</span> {active > 0 && <span className="ml-1 rounded-full bg-amarelo px-2 py-0.5 text-[0.72rem]">{active} ativo(s)</span>}
            </summary>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div><label htmlFor="tipo" className={label}>Tipo</label>
                <select id="tipo" name="tipo" defaultValue={f.tipo ?? ""} className={select}><option value="">Todos</option>{kinds.map((k) => <option key={k} value={k}>{KIND_LABELS[k]}</option>)}</select></div>
              <div><label htmlFor="ano" className={label}>Ano</label>
                <select id="ano" name="ano" defaultValue={f.ano ?? ""} className={select}><option value="">Todos</option>{years.map((y) => <option key={y}>{y}</option>)}</select></div>
              <div><label htmlFor="mes" className={label}>Mês</label>
                <select id="mes" name="mes" defaultValue={f.mes ?? ""} className={select}><option value="">Todos</option>{MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>)}</select></div>
              <div><label htmlFor="tema" className={label}>Tema</label>
                <select id="tema" name="tema" defaultValue={f.tema ?? ""} className={select}><option value="">Todos</option>{Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div><label htmlFor="bairro" className={label}>Bairro</label>
                <select id="bairro" name="bairro" defaultValue={f.bairro ?? ""} className={select}><option value="">Todos</option>{bairros.map(([s, n]) => <option key={s} value={s}>{n}</option>)}</select></div>
              <div><label htmlFor="situacao" className={label}>Situação</label>
                <select id="situacao" name="situacao" defaultValue={f.situacao ?? ""} className={select}><option value="">Todas</option>{Object.entries(STAGE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div><label htmlFor="autoria" className={label}>Autoria</label>
                <select id="autoria" name="autoria" defaultValue={f.autoria ?? ""} className={select}><option value="">Todas</option><option value="individual">Individual</option><option value="coletiva">Coletiva (coautoria)</option></select></div>
              <div><label htmlFor="numero" className={label}>Número</label>
                <input id="numero" name="numero" inputMode="numeric" defaultValue={f.numero} placeholder="Ex.: 58" className={select} /></div>
              <div><label htmlFor="periodo" className={label}>Período</label>
                <select id="periodo" name="periodo" defaultValue={f.periodo ?? ""} className={select}><option value="">Mandato (desde 2025)</option><option value="todos">Incluir registros anteriores</option></select></div>
              <div><label htmlFor="ordem" className={label}>Ordenar por</label>
                <select id="ordem" name="ordem" defaultValue={f.ordem ?? ""} className={select}><option value="">{f.q ? "Relevância" : "Mais recentes"}</option><option value="recentes">Mais recentes</option><option value="antigos">Mais antigos</option><option value="numero">Número</option><option value="relevancia">Relevância</option></select></div>
            </div>
          </details>
          <input type="hidden" name="vista" value={f.vista ?? ""} />
          <input type="hidden" name="pagina" value="" />
        </form>

        <h2 className="sr-only">Resultados</h2>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[0.9rem] text-grafite" aria-live="polite">
            <strong className="text-azul">{filtered.length.toLocaleString("pt-BR")}</strong> registro(s) encontrado(s)
          </p>
          <div className="flex items-center gap-2">
            <a href={`/api/dados/proposicoes.csv${toQuery(f, { pagina: undefined, vista: undefined })}`} className={buttonClass("outline")}><Download className="size-4" aria-hidden="true" /> CSV</a>
            <div className="flex rounded-full ring-1 ring-linha" role="group" aria-label="Modo de visualização">
              <Link href={toQuery(f, { vista: "cards", pagina: undefined }) || "?"} aria-current={vista === "cards" ? "true" : undefined} aria-label="Cards" className={`grid size-11 place-items-center rounded-full ${vista === "cards" ? "bg-azul text-white" : "text-azul"}`}><LayoutGrid className="size-4" aria-hidden="true" /></Link>
              <Link href={toQuery(f, { vista: "lista", pagina: undefined })} aria-current={vista === "lista" ? "true" : undefined} aria-label="Lista" className={`grid size-11 place-items-center rounded-full ${vista === "lista" ? "bg-azul text-white" : "text-azul"}`}><List className="size-4" aria-hidden="true" /></Link>
            </div>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="card mt-6 p-10 text-center text-cinza">Nenhum registro com esses filtros. <Link href="/atividade-legislativa" className="font-semibold text-azul underline">Limpar filtros</Link></div>
        ) : vista === "cards" ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{items.map((r) => <RecordCard key={r.id} r={r} />)}</div>
        ) : (
          <div className="card mt-6 overflow-hidden">
            <ul className="divide-y divide-linha">
              {items.map((r) => (
                <li key={r.id} className="relative grid gap-2 p-4 hover:bg-gelo md:grid-cols-[180px_1fr_auto] md:items-center md:gap-6">
                  <div>
                    <Link href={`/atividade-legislativa/${r.id}`} className="font-extrabold text-azul after:absolute after:inset-0">{recordTitle(r)}</Link>
                    <p className="text-[0.76rem] text-cinza">{formatDate(r.date)}</p>
                  </div>
                  <p className="line-clamp-2 text-[0.88rem] text-grafite/85">{readableSummary(r.summary)}</p>
                  <StageBadge stage={r.stage} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Paginação" className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {page > 1 && <Link className={buttonClass("outline")} href={toQuery(f, { pagina: String(page - 1) })}>← Anterior</Link>}
            <span className="px-3 text-[0.88rem] text-cinza">Página {page} de {pages}</span>
            {page < pages && <Link className={buttonClass("outline")} href={toQuery(f, { pagina: String(page + 1) })}>Próxima →</Link>}
          </nav>
        )}

        <aside className="mt-12 rounded-2xl border-l-4 border-amarelo bg-gelo p-6 text-[0.88rem] leading-relaxed text-grafite/85">
          <p className="font-extrabold text-azul">Como ler estes dados</p>
          <p className="mt-2">Projeto apresentado não é projeto aprovado, e aprovação não é lei: só aparece “Convertido em lei” quando a Câmara registra a sanção ou promulgação. Indicação é sugestão ao Executivo, e “Resposta recebida” não significa serviço executado. “Coletiva” indica proposições assinadas com outros vereadores. Registros de 2023 e 2024 são anteriores ao mandato e ficam fora dos indicadores.</p>
          <p className="mt-2">Fonte: <a className="font-semibold text-azul underline" href={DATA_SOURCE_URL} target="_blank" rel="noopener noreferrer">SPL Online da Câmara Municipal de Santo André</a>.</p>
        </aside>
      </div>
    </>
  );
}
