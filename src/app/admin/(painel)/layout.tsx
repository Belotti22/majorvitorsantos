import Image from "next/image";
import Link from "next/link";
import { ExternalLink, FileUp, FolderOpen, Gauge, History, Inbox, LogOut, Users } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { requireStaff, ROLE_LABELS } from "@/lib/admin/session";
import { signOut } from "@/lib/admin/actions";
import { TABLES } from "@/lib/admin/tables";
import { SetupNotice } from "@/components/admin/SetupNotice";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  if (!isSupabaseConfigured()) return <SetupNotice />;
  const { profile, user } = await requireStaff();
  const admin = profile.role === "admin";
  const link = "flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-[0.88rem] font-semibold text-white/85 hover:bg-white/10 hover:text-white";
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[250px_1fr]">
      <aside className="malha bg-azul text-white lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="p-5"><Link href="/admin"><Image src="/img/logo-oficial.png" alt="Painel do portal" width={600} height={252} className="h-10 w-auto" /></Link></div>
        <nav aria-label="Painel" className="space-y-0.5 px-3 pb-6">
          <Link href="/admin" className={link}><Gauge className="size-4" aria-hidden="true" /> Visão geral</Link>
          <p className="px-3 pb-1 pt-4 text-[0.7rem] font-bold uppercase tracking-widest text-amarelo">Conteúdo</p>
          {Object.values(TABLES).map((t) => <Link key={t.table} href={`/admin/conteudo/${t.table}`} className={link}><FolderOpen className="size-4" aria-hidden="true" /> {t.label}</Link>)}
          <p className="px-3 pb-1 pt-4 text-[0.7rem] font-bold uppercase tracking-widest text-amarelo">Dados</p>
          <Link href="/admin/importar" className={link}><FileUp className="size-4" aria-hidden="true" /> Importar / exportar</Link>
          {admin && <Link href="/admin/contatos" className={link}><Inbox className="size-4" aria-hidden="true" /> Contatos</Link>}
          {admin && <Link href="/admin/usuarios" className={link}><Users className="size-4" aria-hidden="true" /> Usuários</Link>}
          {admin && <Link href="/admin/auditoria" className={link}><History className="size-4" aria-hidden="true" /> Auditoria</Link>}
          <Link href="/" className={link} target="_blank"><ExternalLink className="size-4" aria-hidden="true" /> Ver portal</Link>
        </nav>
      </aside>
      <div>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-linha bg-white px-6 py-3">
          <p className="text-[0.85rem] text-cinza"><strong className="text-grafite">{profile.full_name || user.email}</strong> · {ROLE_LABELS[profile.role]}</p>
          <div className="flex gap-2">
            <Link href="/admin/nova-senha" className="inline-flex min-h-10 items-center rounded-full px-4 text-[0.82rem] font-semibold text-azul hover:bg-gelo">Alterar senha</Link>
            <form action={signOut}><button className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.82rem] font-semibold text-azul hover:bg-gelo"><LogOut className="size-4" aria-hidden="true" /> Sair</button></form>
          </div>
        </header>
        <main id="conteudo" className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
