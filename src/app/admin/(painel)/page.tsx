import Link from "next/link";
import { requireStaff } from "@/lib/admin/session";
import { STATUS_LABELS, TABLES } from "@/lib/admin/tables";
import { formatDate } from "@/lib/legislative";

export const dynamic = "force-dynamic";
export const metadata = { title: "Visão geral" };

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const { sb } = await requireStaff();
  const sp = await searchParams;
  const counts = await Promise.all(
    Object.values(TABLES).map(async (t) => {
      const per = await Promise.all(Object.keys(STATUS_LABELS).map(async (s) => [s, (await sb.from(t.table).select("*", { count: "exact", head: true }).eq("status", s)).count ?? 0] as const));
      return { t, per: Object.fromEntries(per) as Record<string, number> };
    }),
  );
  const pending = (await sb.from("legislative_items").select("*", { count: "exact", head: true }).eq("needs_review", true)).count ?? 0;
  const { data: syncs } = await sb.from("sync_logs").select("*").order("started_at", { ascending: false }).limit(5);
  return (
    <div className="space-y-8">
      <h1 className="text-[1.8rem] font-extrabold text-azul">Visão geral</h1>
      {sp.erro === "permissao" && <p role="alert" className="rounded-xl bg-[#fdecea] p-3 text-[0.88rem] text-alerta">Seu perfil não tem permissão para essa área.</p>}
      {pending > 0 && <Link href="/admin/conteudo/legislative_items?status=review" className="block rounded-xl border-l-4 border-amarelo bg-white p-4 font-semibold text-grafite hover:bg-amarelo-100/50">{pending} proposição(ões) importada(s) aguardando revisão →</Link>}
      <div className="overflow-x-auto rounded-2xl border border-linha bg-white">
        <table className="w-full min-w-[640px] text-left text-[0.9rem]">
          <thead className="bg-gelo text-[0.75rem] uppercase tracking-wider text-cinza"><tr><th className="px-4 py-3">Conteúdo</th>{Object.values(STATUS_LABELS).map((l) => <th key={l} className="px-4 py-3">{l}</th>)}</tr></thead>
          <tbody>
            {counts.map(({ t, per }) => (
              <tr key={t.table} className="border-t border-linha">
                <td className="px-4 py-3 font-bold"><Link href={`/admin/conteudo/${t.table}`} className="text-azul hover:underline">{t.label}</Link></td>
                {Object.keys(STATUS_LABELS).map((s) => <td key={s} className="px-4 py-3"><Link href={`/admin/conteudo/${t.table}?status=${s}`} className="hover:underline">{per[s]}</Link></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="card p-6">
        <h2 className="mb-3 text-[1.1rem] font-extrabold text-azul">Últimas importações</h2>
        {syncs?.length ? (
          <ul className="space-y-2 text-[0.88rem]">{syncs.map((s) => <li key={s.id}>{formatDate(String(s.started_at).slice(0, 10))} · {s.source} · <strong>{s.status}</strong> · {s.new_records} novos, {s.updated_records} atualizados</li>)}</ul>
        ) : <p className="text-[0.88rem] text-cinza">Nenhuma importação registrada.</p>}
        <p className="mt-4 text-[0.8rem] text-cinza">O SPL Online bloqueia acessos automatizados de servidores; a atualização é feita pela importação do CSV oficial em &quot;Importar / exportar&quot;.</p>
      </section>
    </div>
  );
}
