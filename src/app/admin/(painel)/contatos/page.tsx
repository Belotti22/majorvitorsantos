import { requireStaff } from "@/lib/admin/session";
import { updateContactStatus } from "@/lib/admin/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contatos" };
const ST: Record<string, string> = { novo: "Novo", em_atendimento: "Em atendimento", respondido: "Respondido", arquivado: "Arquivado" };

export default async function ContactsPage() {
  const { sb } = await requireStaff(["admin"]);
  const { data } = await sb.from("contact_requests").select("*").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="max-w-5xl">
      <h1 className="mb-2 text-[1.8rem] font-extrabold text-azul">Mensagens recebidas</h1>
      <p className="mb-6 text-[0.85rem] text-cinza">Dados pessoais protegidos pela LGPD: acesso restrito a administradores e uso exclusivo para o atendimento. É proibido usá-los para fins eleitorais ou de segmentação política.</p>
      {process.env.CONTACT_COLLECTION_ENABLED !== "true" && <p className="mb-6 rounded-xl border-l-4 border-amarelo bg-white p-4 text-[0.88rem]">A coleta pelo formulário está <strong>desativada</strong> (variável CONTACT_COLLECTION_ENABLED).</p>}
      <ul className="space-y-4">
        {(data ?? []).map((c) => (
          <li key={c.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.8rem] text-cinza"><span>{c.protocol} · {new Date(c.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}</span><span>{c.subject}</span></div>
            <p className="mt-2 font-bold">{c.name} · <a className="text-azul" href={`mailto:${c.email}`}>{c.email}</a>{c.phone ? ` · ${c.phone}` : ""}{c.neighborhood ? ` · ${c.neighborhood}` : ""}</p>
            <p className="mt-2 whitespace-pre-line text-[0.9rem] text-grafite/90">{c.message}</p>
            <form action={updateContactStatus} className="mt-3 flex items-center gap-2">
              <input type="hidden" name="id" value={c.id} />
              <select name="status" defaultValue={c.status} className="min-h-10 rounded-lg border border-linha px-2 text-[0.85rem]">{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <button className="min-h-10 rounded-full bg-azul px-4 text-[0.8rem] font-bold text-white">Atualizar</button>
            </form>
          </li>
        ))}
        {!data?.length && <li className="rounded-xl bg-white p-6 text-cinza">Nenhuma mensagem.</li>}
      </ul>
    </div>
  );
}
