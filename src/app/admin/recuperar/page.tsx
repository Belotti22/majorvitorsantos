import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { requestReset } from "@/lib/admin/actions";
import { ActionForm, Submit, input } from "@/components/admin/Forms";
import { SetupNotice } from "@/components/admin/SetupNotice";

export const metadata = { title: "Recuperar senha" };

export default function ResetPage() {
  if (!isSupabaseConfigured()) return <SetupNotice />;
  return (
    <main id="conteudo" className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-md p-6">
        <h1 className="text-[1.4rem] font-extrabold text-azul">Recuperar senha</h1>
        <p className="mt-2 text-[0.88rem] text-cinza">Enviaremos um link seguro para você criar uma nova senha.</p>
        <ActionForm action={requestReset} className="mt-5 space-y-4">
          <label className="block text-[0.88rem] font-bold">E-mail<input name="email" type="email" autoComplete="username" required className={input} /></label>
          <Submit>Enviar link</Submit>
        </ActionForm>
        <Link href="/admin/login" className="mt-4 inline-block text-[0.85rem] font-semibold text-azul hover:underline">Voltar ao login</Link>
      </div>
    </main>
  );
}
