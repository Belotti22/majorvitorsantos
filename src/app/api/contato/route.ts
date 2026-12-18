import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { SUBJECTS, contactSchema } from "@/lib/forms/contact";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { supabaseService } from "@/lib/supabase/server";

// limite simples por IP (memória da instância): 5 envios a cada 10 minutos
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= 5) return NextResponse.json({ ok: false, error: "Muitas tentativas. Tente novamente em alguns minutos." }, { status: 429 });
  hits.set(ip, [...recent, now]);

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Requisição inválida." }, { status: 400 }); }
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Verifique os campos do formulário.", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  const d = parsed.data;
  // anti-spam: honeypot preenchido ou envio em menos de 3 s
  if (d.website || (d.startedAt && now - d.startedAt < 3000)) return NextResponse.json({ ok: true, protocol: null });

  // No piloto, nenhum dado de cidadão é armazenado até que o armazenamento seja configurado e autorizado.
  const enabled = process.env.CONTACT_COLLECTION_ENABLED === "true" && isSupabaseConfigured() ;
  if (!enabled) return NextResponse.json({ ok: false, pilot: true, error: "O atendimento on-line ainda não está ativo nesta versão de teste. Nenhum dado foi armazenado." }, { status: 503 });

  const protocol = `MVS-${new Date().getFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;
  const ipHash = createHash("sha256").update(`${ip}:${process.env.IP_HASH_SALT ?? ""}`).digest("hex");
  const sb = supabaseService();
  if (!sb) return NextResponse.json({ ok: false, pilot: true, error: "Atendimento on-line indisponível." }, { status: 503 });
  const { error } = await sb.from("contact_requests").insert({
    protocol, name: d.name, email: d.email, phone: d.phone || null, neighborhood: d.neighborhood || null,
    category: d.subject, subject: SUBJECTS[d.subject], message: d.message, consent_at: new Date().toISOString(), ip_hash: ipHash,
  });
  if (error) {
    console.error("[contato] falha ao gravar", error.message);
    return NextResponse.json({ ok: false, error: "Não foi possível registrar agora. Tente novamente ou use o telefone do gabinete." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, protocol });
}
