import { requireStaff, ROLE_LABELS } from "@/lib/admin/session";
import { inviteUser, updateUser } from "@/lib/admin/actions";
import { ActionForm, Submit, input } from "@/components/admin/Forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Usuários" };

export default async function UsersPage({ searchParams }: PageProps<"/admin/usuarios">) {
  const { sb } = await requireStaff(["admin"]);
  const sp = await searchParams;
  const { data: users } = await sb.from("profiles").select("id, full_name, role, active, created_at").order("created_at");
  return (
    <div className="max-w-4xl space-y-8">
      <h1 className="text-[1.8rem] font-extrabold text-azul">Usuários</h1>
      {sp.erro === "proprio" && <p role="alert" className="rounded-xl bg-[#fdecea] p-3 text-alerta">Você não pode remover o seu próprio acesso de administrador.</p>}
      <section className="card p-6">
        <h2 className="mb-1 text-[1.1rem] font-extrabold text-azul">Convidar pessoa da equipe</h2>
        <p className="mb-4 text-[0.82rem] text-cinza">A pessoa recebe um e-mail e cria a própria senha. Ninguém precisa compartilhar senha.</p>
        <ActionForm action={inviteUser} className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[0.88rem] font-bold">Nome<input name="full_name" required className={input} /></label>
          <label className="block text-[0.88rem] font-bold">E-mail<input name="email" type="email" required className={input} /></label>
          <label className="block text-[0.88rem] font-bold">Perfil<select name="role" className={input} defaultValue="editor">{Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <div className="flex items-end"><Submit>Enviar convite</Submit></div>
        </ActionForm>
        <ul className="mt-5 space-y-1 text-[0.8rem] text-cinza">
          <li><strong>Editor:</strong> cria e edita rascunhos e envia para revisão.</li>
          <li><strong>Revisor:</strong> aprova, publica, arquiva e importa dados oficiais.</li>
          <li><strong>Administrador:</strong> tudo, mais usuários, contatos e auditoria.</li>
        </ul>
      </section>
      <div className="overflow-x-auto rounded-2xl border border-linha bg-white">
        <table className="w-full min-w-[600px] text-left text-[0.88rem]">
          <thead className="bg-gelo text-[0.75rem] uppercase tracking-wider text-cinza"><tr><th className="px-4 py-3">Nome</th><th className="px-4 py-3">Perfil e acesso</th></tr></thead>
          <tbody>
            {(users ?? []).map((u) => (
              <tr key={u.id} className="border-t border-linha">
                <td className="px-4 py-3 font-semibold">{u.full_name || "(sem nome)"}</td>
                <td className="px-4 py-3">
                  <form action={updateUser} className="flex flex-wrap items-center gap-3">
                    <input type="hidden" name="id" value={u.id} />
                    <select name="role" defaultValue={u.role} className="min-h-10 rounded-lg border border-linha px-2">{Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <label className="flex items-center gap-1.5"><input type="checkbox" name="active" defaultChecked={u.active} className="size-4" /> Ativo</label>
                    <button className="min-h-10 rounded-full bg-azul px-4 text-[0.8rem] font-bold text-white">Salvar</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
