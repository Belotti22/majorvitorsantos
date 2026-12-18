import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, ChevronLeft, ChevronRight, ExternalLink, MapPin } from "lucide-react";
import { getEvents } from "@/lib/repo";
import { EVENT_TYPE_LABELS } from "@/lib/content";
import { formatDate } from "@/lib/legislative";
import { PageHero } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";
import type { PublicEvent } from "@/lib/types";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Agenda pública",
  description: "Compromissos públicos do vereador Major Vitor Santos: sessões, audiências, visitas técnicas e eventos institucionais.",
  alternates: { canonical: "/agenda" },
};

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const WEEK = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const shift = (ym: string, n: number) => {
  const [y, m] = ym.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + n, 1));
  return dt.toISOString().slice(0, 7);
};

function EventItem({ e }: { e: PublicEvent }) {
  return (
    <li className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
      <div className="flex w-20 shrink-0 flex-col items-center rounded-xl bg-azul py-3 text-white">
        <span className="display text-[2rem] leading-none">{e.start.slice(8, 10)}</span>
        <span className="text-[0.72rem] font-bold uppercase tracking-wider text-amarelo">{MONTHS[Number(e.start.slice(5, 7)) - 1].slice(0, 3)} {e.start.slice(2, 4)}</span>
      </div>
      <div className="flex-1">
        <Badge tone="verde">{EVENT_TYPE_LABELS[e.type]}</Badge>
        <h3 className="mt-2 text-[1.05rem] font-extrabold text-azul">{e.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-[0.85rem] text-cinza"><MapPin className="size-4" aria-hidden="true" />{e.location}{e.time ? ` · ${e.time}` : ""}</p>
        {e.description && <p className="mt-2 text-[0.9rem] text-grafite/85">{e.description}</p>}
        <div className="mt-3 flex flex-wrap gap-4 text-[0.82rem] font-semibold">
          <a href={`/api/agenda?id=${e.id}`} className="inline-flex items-center gap-1.5 text-verde-700 hover:underline" download><CalendarPlus className="size-4" aria-hidden="true" /> Adicionar à minha agenda</a>
          {e.sourceUrl && <a href={e.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-azul hover:underline"><ExternalLink className="size-4" aria-hidden="true" /> Fonte</a>}
        </div>
      </div>
    </li>
  );
}

export default async function AgendaPage({ searchParams }: PageProps<"/agenda">) {
  const sp = await searchParams;
  const events = await getEvents();
  const today = new Date().toISOString().slice(0, 10);
  const vista = sp.vista === "mes" ? "mes" : "lista";
  const mes = typeof sp.mes === "string" && /^\d{4}-\d{2}$/.test(sp.mes) ? sp.mes : (events[0]?.start.slice(0, 7) ?? today.slice(0, 7));
  const upcoming = events.filter((e) => e.start >= today).reverse();
  const past = events.filter((e) => e.start < today);
  const tab = (v: string, label: string) => (
    <Link href={v === "lista" ? "/agenda" : `/agenda?vista=mes&mes=${mes}`} aria-current={vista === v ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-full px-5 text-[0.88rem] font-bold ring-1 ring-inset ${vista === v ? "bg-azul text-white ring-azul" : "bg-white text-azul ring-linha hover:bg-gelo"}`}>{label}</Link>
  );

  // calendário mensal
  const [y, m] = mes.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const inMonth = events.filter((e) => e.start.startsWith(mes));

  return (
    <>
      <PageHero crumbs={[{ label: "Agenda" }]} eyebrow="Compromissos públicos" title="Agenda pública" description="Somente compromissos públicos e institucionais documentados. Agendas privadas e de segurança não são divulgadas." />
      <div className="container-site py-10">
        <nav aria-label="Modo de visualização" className="mb-8 flex flex-wrap gap-2">{tab("lista", "Lista")}{tab("mes", "Calendário mensal")}<a href="/api/agenda" download className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[0.85rem] font-semibold text-verde-700 hover:bg-gelo"><CalendarPlus className="size-4" aria-hidden="true" /> Baixar agenda (.ics)</a></nav>

        {vista === "lista" ? (
          <>
            <section aria-labelledby="prox">
              <h2 id="prox" className="mb-4 text-[1.4rem] font-extrabold text-azul">Próximos compromissos</h2>
              {upcoming.length ? <ul className="space-y-4">{upcoming.map((e) => <EventItem key={e.id} e={e} />)}</ul> : <p className="rounded-xl bg-gelo p-6 text-cinza">Não há compromissos públicos futuros confirmados no momento. A pauta das sessões é publicada pela Câmara Municipal.</p>}
            </section>
            <section aria-labelledby="ant" className="mt-12">
              <h2 id="ant" className="mb-4 text-[1.4rem] font-extrabold text-azul">Compromissos realizados</h2>
              <ul className="space-y-4">{past.map((e) => <EventItem key={e.id} e={e} />)}</ul>
            </section>
          </>
        ) : (
          <section aria-labelledby="cal">
            <div className="mb-4 flex items-center justify-between">
              <Link href={`/agenda?vista=mes&mes=${shift(mes, -1)}`} className="inline-flex size-11 items-center justify-center rounded-full ring-1 ring-linha hover:bg-gelo" aria-label="Mês anterior"><ChevronLeft className="size-5" /></Link>
              <h2 id="cal" className="display text-[1.8rem] text-azul">{MONTHS[m - 1]} {y}</h2>
              <Link href={`/agenda?vista=mes&mes=${shift(mes, 1)}`} className="inline-flex size-11 items-center justify-center rounded-full ring-1 ring-linha hover:bg-gelo" aria-label="Próximo mês"><ChevronRight className="size-5" /></Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] table-fixed border-collapse">
                <caption className="sr-only">Calendário de {MONTHS[m - 1]} de {y}</caption>
                <thead><tr>{WEEK.map((w) => <th key={w} className="pb-2 text-[0.78rem] font-bold uppercase text-cinza">{w}</th>)}</tr></thead>
                <tbody>
                  {Array.from({ length: cells.length / 7 }, (_, r) => (
                    <tr key={r}>
                      {cells.slice(r * 7, r * 7 + 7).map((d, i) => {
                        const iso = d ? `${mes}-${String(d).padStart(2, "0")}` : "";
                        const evs = d ? inMonth.filter((e) => e.start === iso) : [];
                        return (
                          <td key={i} className={`h-24 border border-linha p-1.5 align-top ${d ? "bg-white" : "bg-gelo"} ${iso === today ? "ring-2 ring-inset ring-amarelo" : ""}`}>
                            {d && <span className="text-[0.8rem] font-bold text-cinza">{d}</span>}
                            {evs.map((e) => <p key={e.id} className="mt-1 line-clamp-3 rounded bg-azul px-1.5 py-1 text-[0.7rem] font-semibold leading-tight text-white" title={e.title}>{e.title}</p>)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {inMonth.length > 0 ? <ul className="mt-8 space-y-4">{inMonth.map((e) => <EventItem key={e.id} e={e} />)}</ul> : <p className="mt-6 text-cinza">Nenhum compromisso público registrado neste mês.</p>}
          </section>
        )}
        <p className="mt-10 text-[0.8rem] text-cinza">Datas conforme as fontes indicadas em cada compromisso. Horários só aparecem quando publicados pela fonte. Atualizado em {formatDate("2026-12-18")}.</p>
      </div>
    </>
  );
}
