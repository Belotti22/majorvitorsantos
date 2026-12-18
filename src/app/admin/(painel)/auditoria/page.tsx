import { requireStaff } from "@/lib/admin/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Auditoria" };

export default async function AuditPage() {
  const { sb } = await requireStaff(["admin"]);
  const { data: logs } = await sb.from("audit_logs").select("id, actor, action, table_name, row_key, created_at").order("created_at", { ascending: false }).limit(200);
  const { data: people } = await sb.from("profiles").select("id, full_name");
  const name = new Map((people ?? []).map((p) => [p.id, p.full_name]));
  return (
    <div>
      <h1 className="mb-2 text-[1.8rem] font-extrabold text-azul">Histórico de alterações</h1>
      <p className="mb-6 text-[0.85rem] text-cinza">Registro automático de toda inclusão, edição e exclusão de conteúdo (últimos 200 eventos).</p>
      <div className="overflow-x-auto rounded-2xl border border-linha bg-white">
        <table className="w-full min-w-[640px] text-left text-[0.85rem]">
          <thead className="bg-gelo text-[0.75rem] uppercase tracking-wider text-cinza"><tr><th className="px-4 py-3">Quando</th><th className="px-4 py-3">Quem</th><th className="px-4 py-3">Ação</th><th className="px-4 py-3">Conteúdo</th></tr></thead>
          <tbody>
            {(logs ?? []).map((l) => (
              <tr key={l.id} className="border-t border-linha">
                <td className="px-4 py-2">{new Date(l.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}</td>
                <td className="px-4 py-2">{l.actor ? name.get(l.actor) ?? "Usuário" : "Sistema"}</td>
                <td className="px-4 py-2">{({ INSERT: "Criou", UPDATE: "Editou", DELETE: "Excluiu" } as Record<string, string>)[l.action] ?? l.action}</td>
                <td className="px-4 py-2">{l.table_name} · {l.row_key}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
