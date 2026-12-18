"use client";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { SUBJECTS, contactSchema } from "@/lib/forms/contact";

type Errors = Partial<Record<string, string>>;

export function ContactForm({ pilot, defaultSubject }: { pilot: boolean; defaultSubject?: string }) {
  const started = useRef(0);
  useEffect(() => { started.current = Date.now(); }, []);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<{ status: "idle" | "sending" | "done" | "error"; msg?: string; protocol?: string | null }>({ status: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), phone: String(fd.get("phone") ?? ""),
      neighborhood: String(fd.get("neighborhood") ?? ""), subject: String(fd.get("subject") ?? ""), message: String(fd.get("message") ?? ""),
      consent: fd.get("consent") === "on", website: String(fd.get("website") ?? ""), startedAt: started.current,
    };
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const fe = parsed.error.flatten().fieldErrors as Record<string, string[]>;
      setErrors(Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0]])));
      const firstKey = Object.keys(fe)[0];
      (e.currentTarget.elements.namedItem(firstKey) as HTMLElement | null)?.focus();
      return;
    }
    setErrors({});
    setState({ status: "sending" });
    try {
      const res = await fetch("/api/contato", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const json = await res.json();
      if (json.ok) setState({ status: "done", protocol: json.protocol });
      else setState({ status: "error", msg: json.error });
    } catch {
      setState({ status: "error", msg: "Falha de conexão. Tente novamente." });
    }
  }

  if (state.status === "done")
    return (
      <div className="card p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto size-12 text-verde-700" aria-hidden="true" />
        <h2 className="mt-4 text-[1.4rem] font-extrabold text-azul">Mensagem recebida</h2>
        {state.protocol && <p className="mt-2 text-grafite">Seu protocolo: <strong>{state.protocol}</strong></p>}
        <p className="mt-2 text-[0.9rem] text-cinza">A equipe do gabinete vai analisar sua mensagem.</p>
      </div>
    );

  const field = "mt-1.5 block min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-[0.95rem] outline-none focus:border-azul focus:ring-2 focus:ring-azul/20";
  const err = (k: string) => errors[k] && <p id={`${k}-err`} className="mt-1 text-[0.8rem] font-semibold text-alerta">{errors[k]}</p>;
  const cls = (k: string) => `${field} ${errors[k] ? "border-alerta" : "border-linha"}`;
  const aria = (k: string) => ({ "aria-invalid": !!errors[k] || undefined, "aria-describedby": errors[k] ? `${k}-err` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5 p-6 md:p-8" aria-label="Formulário de contato">
      {pilot && (
        <p className="rounded-xl border-l-4 border-amarelo bg-amarelo-100/60 p-4 text-[0.88rem] leading-relaxed text-grafite">
          <strong>Versão de teste:</strong> o formulário valida os campos, mas ainda não armazena nem envia mensagens. Para falar com o gabinete agora, use o telefone ao lado.
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-[0.88rem] font-bold text-grafite">Nome completo *<input name="name" autoComplete="name" className={cls("name")} {...aria("name")} />{err("name")}</label>
        <label className="block text-[0.88rem] font-bold text-grafite">E-mail *<input name="email" type="email" autoComplete="email" className={cls("email")} {...aria("email")} />{err("email")}</label>
        <label className="block text-[0.88rem] font-bold text-grafite">Telefone (opcional)<input name="phone" type="tel" autoComplete="tel" className={cls("phone")} {...aria("phone")} />{err("phone")}</label>
        <label className="block text-[0.88rem] font-bold text-grafite">Bairro (opcional)<input name="neighborhood" className={cls("neighborhood")} {...aria("neighborhood")} />{err("neighborhood")}</label>
      </div>
      <label className="block text-[0.88rem] font-bold text-grafite">Assunto *
        <select name="subject" defaultValue={defaultSubject && defaultSubject in SUBJECTS ? defaultSubject : ""} className={cls("subject")} {...aria("subject")}>
          <option value="">Selecione</option>
          {Object.entries(SUBJECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>{err("subject")}
      </label>
      <label className="block text-[0.88rem] font-bold text-grafite">Mensagem *<textarea name="message" rows={6} className={cls("message")} {...aria("message")} />{err("message")}</label>
      <div className="hidden" aria-hidden="true"><label>Não preencha<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex items-start gap-3 text-[0.85rem] leading-relaxed text-grafite">
        <input type="checkbox" name="consent" className="mt-1 size-5 accent-[#113B62]" {...aria("consent")} />
        <span>Concordo com o tratamento dos meus dados pelo gabinete apenas para responder a esta mensagem, conforme a <a href="/privacidade" className="font-bold text-azul underline">Política de Privacidade</a> e a LGPD. Os dados não serão usados para fins eleitorais.</span>
      </label>
      {err("consent")}
      {state.status === "error" && <p role="alert" className="rounded-xl bg-[#fdecea] p-4 text-[0.88rem] font-semibold text-alerta">{state.msg}</p>}
      <button disabled={state.status === "sending"} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-azul px-7 font-bold text-white hover:bg-azul-600 disabled:opacity-60">
        {state.status === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Enviar mensagem
      </button>
    </form>
  );
}
