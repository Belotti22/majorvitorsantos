import Image from "next/image";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { signIn } from "@/lib/admin/actions";
import { ActionForm, Submit, input } from "@/components/admin/Forms";
import { SetupNotice } from "@/components/admin/SetupNotice";

export const metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (!isSupabaseConfigured()) return <SetupNotice />;
  const sp = await searchParams;
  return (
    <main id="conteudo" className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-card">
        <div className="malha bg-azul p-6"><Image src="/img/logo-oficial.png" alt="Vereador Major Vitor Santos" width={600} height={252} className="h-12 w-auto" /></div>
        <div className="h-1.5 bg-amarelo" />
        <div className="p-6">
          <h1 className="text-[1.4rem] font-extrabold text-azul">Acesso da equipe</h1>
          {sp.erro === "sem-perfil" && <p role="alert" className="mt-3 rounded-xl bg-[#fdecea] p-3 text-[0.85rem] text-alerta">Sua conta não tem perfil ativo. Peça acesso a um administrador.</p>}
          <ActionForm action={signIn} className="mt-5 space-y-4">
            <label className="block text-[0.88rem] font-bold">E-mail<input name="email" type="email" autoComplete="username" required className={input} /></label>
            <label className="block text-[0.88rem] font-bold">Senha<input name="password" type="password" autoComplete="current-password" required className={input} /></label>
            <Submit>Entrar</Submit>
          </ActionForm>
          <Link href="/admin/recuperar" className="mt-4 inline-block text-[0.85rem] font-semibold text-azul hover:underline">Esqueci minha senha</Link>
        </div>
      </div>
    </main>
  );
}
