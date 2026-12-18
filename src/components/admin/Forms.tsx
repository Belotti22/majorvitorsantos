"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import type { ActionState } from "@/lib/admin/actions";

export const input = "mt-1.5 block min-h-11 w-full rounded-xl border border-linha bg-white px-3.5 py-2.5 text-[0.95rem] outline-none focus:border-azul focus:ring-2 focus:ring-azul/20";

export function Submit({ children, variant = "azul" }: { children: React.ReactNode; variant?: "azul" | "amarelo" | "verde" }) {
  const { pending } = useFormStatus();
  const c = variant === "amarelo" ? "bg-amarelo text-azul" : variant === "verde" ? "bg-verde-700 text-white" : "bg-azul text-white";
  return (
    <button disabled={pending} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 font-bold disabled:opacity-60 ${c}`}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}{children}
    </button>
  );
}

export function Feedback({ state }: { state: ActionState }) {
  if (!state) return null;
  if (state.error) return <p role="alert" className="rounded-xl bg-[#fdecea] p-3 text-[0.88rem] font-semibold text-alerta">{state.error}</p>;
  if (state.message) return <p role="status" className="rounded-xl bg-verde-100 p-3 text-[0.88rem] font-semibold text-verde-700">{state.message}</p>;
  return null;
}

/** Formulário genérico ligado a uma server action com estado. */
export function ActionForm({ action, children, className = "space-y-4", encType }: { action: (s: ActionState, fd: FormData) => Promise<ActionState>; children: React.ReactNode; className?: string; encType?: string }) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className={className} encType={encType}>
      {children}
      <Feedback state={state} />
    </form>
  );
}
