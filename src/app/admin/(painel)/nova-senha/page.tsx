import { updatePassword } from "@/lib/admin/actions";
import { ActionForm, Submit, input } from "@/components/admin/Forms";

export const metadata = { title: "Definir senha" };

export default function NewPasswordPage() {
  return (
    <div className="card max-w-md p-6">
      <h1 className="text-[1.4rem] font-extrabold text-azul">Definir nova senha</h1>
      <p className="mt-2 text-[0.85rem] text-cinza">Use pelo menos 12 caracteres. Não reutilize senhas de outros serviços.</p>
      <ActionForm action={updatePassword} className="mt-5 space-y-4">
        <label className="block text-[0.88rem] font-bold">Nova senha<input name="password" type="password" autoComplete="new-password" minLength={12} required className={input} /></label>
        <label className="block text-[0.88rem] font-bold">Confirme a senha<input name="confirm" type="password" autoComplete="new-password" minLength={12} required className={input} /></label>
        <Submit>Salvar senha</Submit>
      </ActionForm>
    </div>
  );
}
