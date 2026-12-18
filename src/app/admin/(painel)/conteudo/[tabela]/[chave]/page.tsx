import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { canPublish, requireStaff } from "@/lib/admin/session";
import { saveRow, setStatus } from "@/lib/admin/actions";
import { STATUS_LABELS, STATUS_TONE, TABLES, TRANSITIONS, type Field } from "@/lib/admin/tables";
import { ActionForm, Submit, input } from "@/components/admin/Forms";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/legislative";

export const dynamic = "force-dynamic";

function toInput(f: Field, v: unknown): string {
  if (v == null) return "";
  if (Array.isArray(v)) return v.join(", ");
  if (f.type === "datetime") return String(v).slice(0, 16);
  if (f.type === "time") return String(v).slice(0, 5);
  return String(v);
}

function FieldInput({ f, v }: { f: Field; v: unknown }) {
  const label = <>{f.label}{f.required && " *"}</>;
  const help = f.help && <span className="mt-1 block text-[0.75rem] font-normal text-cinza">{f.help}</span>;
  if (f.type === "checkbox") return <label className="flex items-center gap-3 text-[0.9rem] font-bold"><input type="checkbox" name={f.name} defaultChecked={Boolean(v)} className="size-5 accent-[#113B62]" />{label}</label>;
  if (f.type === "textarea") return <label className="block text-[0.88rem] font-bold">{label}<textarea name={f.name} defaultValue={toInput(f, v)} rows={4} required={f.required} className={input} />{help}</label>;
  if (f.type === "select")
    return <label className="block text-[0.88rem] font-bold">{label}<select name={f.name} defaultValue={toInput(f, v)} required={f.required} className={input}><option value="">—</option>{Object.entries(f.options ?? {}).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>{help}</label>;
  if (f.type === "file" || f.type === "image")
    return (
      <fieldset className="rounded-xl border border-linha p-4">
        <legend className="px-1 text-[0.88rem] font-bold">{f.label}</legend>
        {v ? <p className="mb-2 break-all text-[0.8rem] text-cinza">Atual: {String(v)}</p> : null}
        <input type="hidden" name={f.name} defaultValue={toInput(f, v)} />
        <input type="file" name={`${f.name}__file`} accept={f.type === "image" ? "image/png,image/jpeg,image/webp" : "application/pdf,image/png,image/jpeg,image/webp"} className="text-[0.85rem]" />
        {help}
      </fieldset>
    );
  const type = { date: "date", time: "time", datetime: "datetime-local", url: "url", number: "number" }[f.type as string] ?? "text";
  return <label className="block text-[0.88rem] font-bold">{label}<input name={f.name} type={type} defaultValue={toInput(f, v)} required={f.required} className={input} />{help}</label>;
}

export default async function EditPage({ params, searchParams }: PageProps<"/admin/conteudo/[tabela]/[chave]">) {
  const { tabela, chave } = await params;
  const cfg = TABLES[tabela];
  if (!cfg) notFound();
  const { sb, profile } = await requireStaff();
  const sp = await searchParams;
  const key = decodeURIComponent(chave);
  const isNew = key === "novo";
  if (isNew && !cfg.canCreate) notFound();
  let row: Record<string, unknown> = {};
  if (!isNew) {
    const { data } = await sb.from(cfg.table).select("*").eq(cfg.key, key).maybeSingle();
    if (!data) notFound();
    row = data;
  }
  const status = String(row.status ?? "draft");
  const transitions = TRANSITIONS.filter((t) => t.from.includes(status) && (!t.publisher || canPublish(profile.role)));
  const { data: history } = isNew || profile.role !== "admin" ? { data: [] } : await sb.from("audit_logs").select("id, action, actor, created_at").eq("table_name", cfg.table).eq("row_key", key).order("created_at", { ascending: false }).limit(10);

  return (
    <div className="max-w-5xl">
      <Link href={`/admin/conteudo/${cfg.table}`} className="text-[0.85rem] font-semibold text-azul hover:underline">← {cfg.label}</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-[1.6rem] font-extrabold text-azul">{isNew ? `Nova ${cfg.singular}` : `Editar ${cfg.singular}`}</h1>
        {!isNew && <Badge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</Badge>}
      </div>
      {sp.salvo && <p role="status" className="mb-4 rounded-xl bg-verde-100 p-3 text-[0.88rem] font-semibold text-verde-700">Registro criado como rascunho.</p>}
      {sp.status && <p role="status" className="mb-4 rounded-xl bg-verde-100 p-3 text-[0.88rem] font-semibold text-verde-700">Situação alterada para {STATUS_LABELS[String(sp.status)]}.</p>}
      {sp.erro && <p role="alert" className="mb-4 rounded-xl bg-[#fdecea] p-3 text-[0.88rem] text-alerta">Essa mudança de situação não é permitida para o seu perfil.</p>}

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          {cfg.table === "legislative_items" && !isNew && (
            <div className="card space-y-1 p-5 text-[0.88rem]">
              <p className="eyebrow text-verde-700">Dados oficiais (somente leitura)</p>
              <p className="font-bold">{String(row.type_official)} {String(row.number ?? "")}/{String(row.year)} · protocolo {formatDate(String(row.date))}</p>
              <p className="text-grafite/90">{String(row.summary)}</p>
              <p className="text-cinza">Situação: {String(row.situation)} · Fase: {String(row.phase ?? "—")} · Verificado em {formatDate(String(row.verified_at))}</p>
              <a href={String(row.source_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-azul hover:underline">Conferir no SPL <ExternalLink className="size-3.5" aria-hidden="true" /></a>
            </div>
          )}
          <ActionForm action={saveRow} className="card space-y-5 p-6">
            <input type="hidden" name="__table" value={cfg.table} />
            <input type="hidden" name="__key" value={isNew ? "novo" : key} />
            {cfg.fields.map((f) => <FieldInput key={f.name} f={f} v={row[f.name]} />)}
            <Submit>{isNew ? "Criar rascunho" : "Salvar alterações"}</Submit>
          </ActionForm>
        </div>
        {!isNew && (
          <aside className="space-y-5">
            <div className="card p-5">
              <h2 className="mb-3 font-extrabold text-azul">Fluxo editorial</h2>
              <ol className="mb-4 space-y-1 text-[0.8rem] text-cinza">{["draft", "review", "approved", "published"].map((s) => <li key={s} className={s === status ? "font-bold text-azul" : ""}>{s === status ? "▸ " : ""}{STATUS_LABELS[s]}</li>)}</ol>
              <div className="flex flex-col gap-2">
                {transitions.map((t) => (
                  <form key={t.to} action={setStatus}>
                    <input type="hidden" name="table" value={cfg.table} /><input type="hidden" name="key" value={key} /><input type="hidden" name="to" value={t.to} />
                    <button className={`min-h-10 w-full rounded-full px-4 text-[0.85rem] font-bold ${t.to === "published" ? "bg-verde-700 text-white" : t.to === "archived" ? "bg-gelo text-cinza" : "bg-azul text-white"}`}>{t.label}</button>
                  </form>
                ))}
              </div>
              {!canPublish(profile.role) && <p className="mt-3 text-[0.75rem] text-cinza">Aprovar e publicar exige perfil de revisor ou administrador.</p>}
            </div>
            {cfg.publicPath && (
              <div className="card p-5 text-[0.85rem]">
                <h2 className="mb-2 font-extrabold text-azul">Pré-visualização</h2>
                <p className="text-cinza">{status === "published" ? "Publicado no portal." : "Ainda não visível ao público."}</p>
                {status === "published" && <a href={cfg.publicPath(row)} target="_blank" className="mt-2 inline-flex items-center gap-1 font-semibold text-azul hover:underline">Abrir no portal <ExternalLink className="size-3.5" aria-hidden="true" /></a>}
                {typeof row.summary === "string" && cfg.table !== "legislative_items" && <div className="mt-3 rounded-xl bg-gelo p-3"><p className="font-extrabold text-azul">{String(row[cfg.titleCol])}</p><p className="mt-1 line-clamp-4 text-grafite/85">{row.summary}</p></div>}
              </div>
            )}
            {history && history.length > 0 && (
              <div className="card p-5 text-[0.8rem]">
                <h2 className="mb-2 font-extrabold text-azul">Histórico</h2>
                <ul className="space-y-1 text-cinza">{history.map((h) => <li key={h.id}>{new Date(h.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })} · {h.action}</li>)}</ul>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
