"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { SITE } from "@/lib/content";
import { parseSplCsv } from "@/lib/spl-csv";
import { supabaseServer, supabaseService } from "@/lib/supabase/server";
import { canPublish, requireStaff, type Role } from "./session";
import { TABLES, TRANSITIONS } from "./tables";

export type ActionState = { ok?: boolean; error?: string; message?: string } | undefined;

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? SITE.url;

// ---------- Autenticação ----------
export async function signIn(_: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = z.object({ email: z.email(), password: z.string().min(8) }).safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return { error: "Informe e-mail e senha válidos." };
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword(parsed.data);
  if (error) return { error: "E-mail ou senha incorretos." };
  redirect("/admin");
}

export async function signOut() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/admin/login");
}

export async function requestReset(_: ActionState, fd: FormData): Promise<ActionState> {
  const email = z.email().safeParse(fd.get("email"));
  if (!email.success) return { error: "Informe um e-mail válido." };
  const sb = await supabaseServer();
  await sb.auth.resetPasswordForEmail(email.data, { redirectTo: `${siteUrl()}/admin/auth/callback?next=/admin/nova-senha` });
  // mesma resposta exista ou não a conta (evita enumeração de usuários)
  return { ok: true, message: "Se o e-mail estiver cadastrado, você receberá um link para criar nova senha." };
}

export async function updatePassword(_: ActionState, fd: FormData): Promise<ActionState> {
  const p = String(fd.get("password") ?? "");
  if (p.length < 12) return { error: "A senha deve ter pelo menos 12 caracteres." };
  if (p !== fd.get("confirm")) return { error: "As senhas não conferem." };
  const sb = await supabaseServer();
  const { error } = await sb.auth.updateUser({ password: p });
  if (error) return { error: "Não foi possível alterar a senha. Solicite um novo link." };
  redirect("/admin");
}

// ---------- Conteúdo ----------
function revalidateSite() {
  for (const p of ["/", "/noticias", "/projetos", "/agenda", "/bairros", "/atividade-legislativa", "/mandato-em-numeros"]) revalidatePath(p);
  revalidatePath("/", "layout");
}

const slugOk = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

export async function saveRow(_: ActionState, fd: FormData): Promise<ActionState> {
  const { sb, profile } = await requireStaff();
  const cfg = TABLES[String(fd.get("__table"))];
  if (!cfg) return { error: "Tabela inválida." };
  const keyVal = String(fd.get("__key") ?? "");
  const isNew = keyVal === "novo";
  if (isNew && !cfg.canCreate) return { error: "Este tipo de registro só entra pela importação oficial." };
  const row: Record<string, unknown> = {};
  for (const f of cfg.fields) {
    const raw = fd.get(f.name);
    if (f.type === "checkbox") { row[f.name] = raw === "on"; continue; }
    if (f.type === "file" || f.type === "image") {
      const file = fd.get(`${f.name}__file`);
      if (file instanceof File && file.size > 0) {
        if (file.size > 10 * 1024 * 1024) return { error: `${f.label}: arquivo acima de 10 MB.` };
        if (!/^(application\/pdf|image\/(png|jpe?g|webp))$/.test(file.type)) return { error: `${f.label}: use PDF, PNG, JPG ou WebP.` };
        const path = `${cfg.table}/${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-")}`;
        const up = await sb.storage.from(f.bucket ?? "documentos").upload(path, file, { contentType: file.type });
        if (up.error) return { error: `Falha no envio do arquivo: ${up.error.message}` };
        row[f.name] = f.type === "image" ? sb.storage.from(f.bucket ?? "midia").getPublicUrl(path).data.publicUrl : path;
        continue;
      }
      if (raw !== null) row[f.name] = String(raw).trim() || null;
      continue;
    }
    const s = raw === null ? "" : String(raw).trim();
    if (f.required && !s) return { error: `Preencha: ${f.label}.` };
    if (f.type === "tags") row[f.name] = s ? s.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean) : [];
    else if (f.type === "numtags") row[f.name] = s ? s.split(/[,;\s]+/).map(Number).filter((n) => Number.isInteger(n) && n > 0) : [];
    else if (f.type === "number") row[f.name] = s ? Number(s) : null;
    else if (f.type === "url" && s && !/^https:\/\//.test(s)) return { error: `${f.label}: use um link https://` };
    else if (f.type === "datetime") row[f.name] = s ? new Date(s).toISOString() : null;
    else row[f.name] = s || null;
  }
  if ("slug" in row && !slugOk(String(row.slug))) return { error: "Slug inválido: use letras minúsculas, números e hífens." };

  let result;
  if (isNew) {
    row.status = "draft";
    if (cfg.table !== "events" && cfg.table !== "documents" && cfg.table !== "neighborhood_actions") row.created_by = (await sb.auth.getUser()).data.user?.id;
    result = await sb.from(cfg.table).insert(row).select(cfg.key).single();
  } else {
    result = await sb.from(cfg.table).update(row).eq(cfg.key, keyVal).select(cfg.key).single();
  }
  if (result.error) {
    const dup = result.error.code === "23505";
    return { error: dup ? "Já existe um registro com este slug ou link (possível duplicidade)." : `Erro ao salvar: ${result.error.message}` };
  }
  revalidateSite();
  const newKey = String((result.data as unknown as Record<string, unknown>)[cfg.key]);
  if (isNew) redirect(`/admin/conteudo/${cfg.table}/${encodeURIComponent(newKey)}?salvo=1`);
  return { ok: true, message: `Alterações salvas por ${profile.full_name || "você"}.` };
}

export async function setStatus(fd: FormData) {
  const { sb, profile } = await requireStaff();
  const cfg = TABLES[String(fd.get("table"))];
  const key = String(fd.get("key"));
  const to = String(fd.get("to"));
  if (!cfg) return;
  const { data: cur } = await sb.from(cfg.table).select("status").eq(cfg.key, key).single();
  const t = TRANSITIONS.find((x) => x.to === to && x.from.includes(String(cur?.status)));
  if (!t || (t.publisher && !canPublish(profile.role))) redirect(`/admin/conteudo/${cfg.table}/${encodeURIComponent(key)}?erro=transicao`);
  await sb.from(cfg.table).update({ status: to }).eq(cfg.key, key);
  revalidateSite();
  redirect(`/admin/conteudo/${cfg.table}/${encodeURIComponent(key)}?status=${to}`);
}

// ---------- Importação do CSV oficial do SPL ----------
export async function importSplCsv(_: ActionState, fd: FormData): Promise<ActionState> {
  const { sb } = await requireStaff(["admin", "revisor"]);
  const file = fd.get("file");
  const dry = fd.get("dry") === "on";
  if (!(file instanceof File) || file.size === 0) return { error: "Selecione o arquivo CSV exportado do SPL Online." };
  if (file.size > 20 * 1024 * 1024) return { error: "Arquivo muito grande (máximo 20 MB)." };
  let parsed;
  try { parsed = parseSplCsv(new Uint8Array(await file.arrayBuffer())); } catch (e) { return { error: (e as Error).message }; }
  if (!parsed.length) return { error: "Nenhum registro encontrado no arquivo." };

  const existing = new Set<number>();
  for (let i = 0; i < parsed.length; i += 500) {
    const { data, error } = await sb.from("legislative_items").select("id").in("id", parsed.slice(i, i + 500).map((r) => r.id));
    if (error) return { error: error.message };
    data?.forEach((d) => existing.add(Number(d.id)));
  }
  const fresh = parsed.filter((r) => !existing.has(r.id));
  const known = parsed.filter((r) => existing.has(r.id));
  if (dry) return { ok: true, message: `Simulação: ${parsed.length} registros no arquivo · ${fresh.length} novos (entrarão em revisão) · ${known.length} existentes (situação e fase serão atualizadas). Nada foi gravado.` };

  const started = new Date().toISOString();
  // Novos: entram "em revisão" para conferência humana antes de publicar.
  for (let i = 0; i < fresh.length; i += 200) {
    const chunk = fresh.slice(i, i + 200);
    const { error } = await sb.from("legislative_items").insert(chunk.map((r) => ({
      id: r.id, kind: r.kind, type: r.type, type_official: r.typeOfficial, number: r.number, year: r.year, process: r.process,
      protocol: r.protocol, date: r.date, summary: r.summary, authorship: r.authorship, situation: r.situation, phase: r.phase,
      sector: r.sector, category: r.category, neighborhood_slug: null, source_url: r.sourceUrl, verified_at: r.verifiedAt,
      status: "review", needs_review: true, stage: r.situation === "Arquivado" ? "arquivado" : "tramitando",
    })));
    if (error) return { error: `Falha ao inserir novos registros: ${error.message}` };
    await sb.from("legislative_authors").insert(chunk.flatMap((r) => r.authors.map((a, position) => ({ item_id: r.id, author: a, position }))));
  }
  // Existentes: atualiza apenas campos oficiais; preserva a curadoria (etapa, notas, tema, bairro).
  let updated = 0;
  for (const r of known) {
    const { error } = await sb.from("legislative_items").update({ situation: r.situation, phase: r.phase, sector: r.sector, verified_at: r.verifiedAt }).eq("id", r.id);
    if (!error) updated++;
  }
  await supabaseService()?.from("sync_logs").insert({ source: "spl_csv_manual", started_at: started, finished_at: new Date().toISOString(), status: updated === known.length ? "ok" : "parcial", new_records: fresh.length, updated_records: updated, message: `Arquivo ${file.name}` });
  revalidateSite();
  return { ok: true, message: `Importação concluída: ${fresh.length} novos registros aguardando revisão e ${updated} atualizados.` };
}

// ---------- Usuários ----------
export async function inviteUser(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireStaff(["admin"]);
  const parsed = z.object({ email: z.email(), full_name: z.string().trim().min(3), role: z.enum(["admin", "editor", "revisor"]) }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Preencha nome, e-mail e perfil corretamente." };
  const svc = supabaseService();
  if (!svc) return { error: "A chave de serviço do Supabase não está configurada no servidor." };
  const { data, error } = await svc.auth.admin.inviteUserByEmail(parsed.data.email, { redirectTo: `${siteUrl()}/admin/auth/callback?next=/admin/nova-senha` });
  if (error || !data.user) return { error: `Convite não enviado: ${error?.message ?? "erro desconhecido"}` };
  const { error: pe } = await svc.from("profiles").upsert({ id: data.user.id, full_name: parsed.data.full_name, role: parsed.data.role, active: true });
  if (pe) return { error: `Usuário convidado, mas o perfil não foi criado: ${pe.message}` };
  revalidatePath("/admin/usuarios");
  return { ok: true, message: `Convite enviado para ${parsed.data.email}. A pessoa define a própria senha pelo link recebido.` };
}

export async function updateUser(fd: FormData) {
  const { sb, user } = await requireStaff(["admin"]);
  const id = String(fd.get("id"));
  const role = String(fd.get("role")) as Role;
  const active = fd.get("active") === "on";
  if (id === user.id && (role !== "admin" || !active)) redirect("/admin/usuarios?erro=proprio");
  await sb.from("profiles").update({ role, active }).eq("id", id);
  revalidatePath("/admin/usuarios");
}

export async function updateContactStatus(fd: FormData) {
  const { sb } = await requireStaff(["admin"]);
  await sb.from("contact_requests").update({ status: String(fd.get("status")) }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/contatos");
}
