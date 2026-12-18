import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/admin/session";
import { STATUS_LABELS, STATUS_TONE, TABLES } from "@/lib/admin/tables";
import { Badge } from "@/components/ui/Badge";
import { input } from "@/components/admin/Forms";

export const dynamic = "force-dynamic";
const PER = 50;

export default async function ListPage({ params, searchParams }: PageProps<"/admin/conteudo/[tabela]">) {
  const { tabela } = await params;
  const cfg = TABLES[tabela];
  if (!cfg) notFound();
  const { sb } = await requireStaff();
  const sp = await searchParams;
  const status = typeof sp.status === "string" && STATUS_LABELS[sp.status] ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const page = Math.max(1, Number(sp.pagina) || 1);
  let query = sb.from(cfg.table).select("*", { count: "exact" });
  if (status) query = query.eq("status", status);
  if (q) query = query.ilike(cfg.titleCol, `%${q.replace(/[%_]/g, "")}%`);
  query = query.order(cfg.dateCol ?? "created_at", { ascending: false }).range((page - 1) * PER, page * PER - 1);
  const { data, count, error } = await query;
  const pages = Math.ceil((count ?? 0) / PER);
  const qs = (p: number) => `?${new URLSearchParams({ ...(status && { status }), ...(q && { q }), pagina: String(p) })}`;
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[1.8rem] font-extrabold text-azul">{cfg.label}</h1>
        <div className="flex gap-2">
          <a href={`/admin/exportar/${cfg.table}`} className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-[0.88rem] font-bold text-azul ring-1 ring-linha hover:bg-gelo">Exportar CSV</a>
          {cfg.canCreate && <Link href={`/admin/conteudo/${cfg.table}/novo`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-azul px-5 text-[0.88rem] font-bold text-white"><Plus className="size-4" aria-hidden="true" /> Nova {cfg.singular}</Link>}
        </div>
      </div>
      <form method="get" className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px_auto]">
        <label><span className="sr-only">Buscar</span><input name="q" defaultValue={q} placeholder="Buscar pelo título" className={input} /></label>
        <label><span className="sr-only">Situação editorial</span><select name="status" defaultValue={status} className={input}><option value="">Todas as situações</option>{Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <button className="mt-1.5 min-h-11 rounded-full bg-azul px-5 font-bold text-white">Filtrar</button>
      </form>
      {error && <p role="alert" className="mb-4 rounded-xl bg-[#fdecea] p-3 text-alerta">{error.message}</p>}
      <p className="mb-3 text-[0.85rem] text-cinza">{count ?? 0} registro(s)</p>
      <div className="overflow-x-auto rounded-2xl border border-linha bg-white">
        <table className="w-full min-w-[720px] text-left text-[0.88rem]">
          <thead className="bg-gelo text-[0.75rem] uppercase tracking-wider text-cinza"><tr><th className="px-4 py-3">Título</th>{cfg.listCols.map((c) => <th key={c.name} className="px-4 py-3">{c.label}</th>)}<th className="px-4 py-3">Situação</th></tr></thead>
          <tbody>
            {(data ?? []).map((r: Record<string, unknown>) => (
              <tr key={String(r[cfg.key])} className="border-t border-linha">
                <td className="max-w-md px-4 py-2.5"><Link href={`/admin/conteudo/${cfg.table}/${encodeURIComponent(String(r[cfg.key]))}`} className="line-clamp-2 font-semibold text-azul hover:underline">{String(r[cfg.titleCol] ?? "(sem título)")}</Link></td>
                {cfg.listCols.map((c) => <td key={c.name} className="px-4 py-2.5">{typeof r[c.name] === "boolean" ? (r[c.name] ? "Sim" : "—") : String(r[c.name] ?? "—")}</td>)}
                <td className="px-4 py-2.5"><Badge tone={STATUS_TONE[String(r.status)]}>{STATUS_LABELS[String(r.status)]}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav aria-label="Paginação" className="mt-5 flex items-center gap-3 text-[0.88rem]">
          {page > 1 && <Link href={qs(page - 1)} className="font-bold text-azul">← Anterior</Link>}
          <span>Página {page} de {pages}</span>
          {page < pages && <Link href={qs(page + 1)} className="font-bold text-azul">Próxima →</Link>}
        </nav>
      )}
    </div>
  );
}
