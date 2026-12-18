import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";

export type Role = "admin" | "editor" | "revisor";
export const ROLE_LABELS: Record<Role, string> = { admin: "Administrador", editor: "Editor", revisor: "Revisor" };

export async function getStaff() {
  if (!isSupabaseConfigured()) return null;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: profile } = await sb.from("profiles").select("full_name, role, active").eq("id", user.id).maybeSingle();
  return { sb, user, profile: profile?.active ? (profile as { full_name: string; role: Role; active: boolean }) : null };
}

export async function requireStaff(roles?: Role[]) {
  const s = await getStaff();
  if (!s) redirect("/admin/login");
  if (!s.profile) redirect("/admin/login?erro=sem-perfil");
  if (roles && !roles.includes(s.profile.role)) redirect("/admin?erro=permissao");
  return { ...s, profile: s.profile };
}

export const canPublish = (role: Role) => role === "admin" || role === "revisor";
