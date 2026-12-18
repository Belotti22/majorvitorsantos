import "server-only";
import { EVENTS, NEWS, PROJECTS, PROJECT_RECORD_RULES } from "./content";
import { records as seedRecords, MANDATE_START } from "./legislative";
import { isSupabaseConfigured } from "./supabase/env";
import { supabasePublic } from "./supabase/server";
import type { LegislativeRecord, NewsItem, Project, PublicEvent } from "./types";

/**
 * Camada de acesso a dados.
 * - Com Supabase configurado: lê somente conteúdo publicado (RLS) do banco.
 * - Sem Supabase (piloto): usa a base verificada e versionada em /data e /src/lib/content.ts.
 * Se o banco falhar, cai para a base versionada e registra o erro no log do servidor.
 */

async function fromDb<T>(fn: () => Promise<T | null>, fallback: T): Promise<T> {
  if (!isSupabaseConfigured()) return fallback;
  try {
    const v = await fn();
    return v && (!Array.isArray(v) || v.length > 0) ? v : fallback;
  } catch (e) {
    console.error("[repo] falha ao ler do Supabase; usando base versionada", e);
    return fallback;
  }
}

export async function getRecords(): Promise<LegislativeRecord[]> {
  return fromDb(async () => {
    const sb = supabasePublic();
    const all: LegislativeRecord[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb
        .from("legislative_items")
        .select("*, legislative_authors(author, position)")
        .order("date", { ascending: false })
        .range(from, from + 999);
      if (error) throw error;
      for (const d of data ?? []) {
        all.push({
          id: d.id, kind: d.kind, type: d.type, typeOfficial: d.type_official, number: d.number, year: d.year,
          process: d.process, protocol: d.protocol, date: d.date, summary: d.summary,
          authors: (d.legislative_authors ?? []).sort((a: { position: number }, b: { position: number }) => a.position - b.position).map((a: { author: string }) => a.author),
          authorship: d.authorship, situation: d.situation, phase: d.phase, sector: d.sector, category: d.category ?? "outros",
          neighborhood: null, neighborhoodSlug: d.neighborhood_slug, sourceUrl: d.source_url, verifiedAt: d.verified_at,
          stage: d.stage, stageNote: d.stage_note, law: d.law, lawDate: d.law_date, preMandate: d.date < MANDATE_START,
        });
      }
      if (!data || data.length < 1000) break;
    }
    // nome do bairro vem da base versionada (mesmo slug)
    const names = new Map(seedRecords.filter((r) => r.neighborhoodSlug).map((r) => [r.neighborhoodSlug!, r.neighborhood!]));
    return all.map((r) => ({ ...r, neighborhood: r.neighborhoodSlug ? names.get(r.neighborhoodSlug) ?? r.neighborhoodSlug : null }));
  }, seedRecords);
}

export async function getRecordById(id: number) {
  const rs = await getRecords();
  return rs.find((r) => r.id === id) ?? null;
}

export async function getNews(): Promise<NewsItem[]> {
  const list = await fromDb(async () => {
    const { data, error } = await supabasePublic().from("news").select("*").order("date", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((d) => ({
      slug: d.slug, kind: d.kind, title: d.title, outlet: d.outlet, date: d.date, category: d.category, summary: d.summary,
      url: d.url, relatedRecordIds: d.related_record_ids, relatedProjects: d.related_projects,
    })) as NewsItem[];
  }, NEWS);
  return [...list].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getProjects(): Promise<Project[]> {
  return fromDb(async () => {
    const sb = supabasePublic();
    const { data, error } = await sb.from("projects").select("*, project_updates(*)").order("featured", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((d) => {
      const seed = PROJECTS.find((p) => p.slug === d.slug);
      return {
        slug: d.slug, title: d.title, category: d.category, status: d.project_status, statusNote: d.status_note ?? "",
        image: d.image_url ? { src: d.image_url, alt: d.image_alt ?? "" } : undefined,
        summary: d.summary, context: d.context ?? "", problem: d.problem ?? "", objective: d.objective ?? "", proposal: d.proposal ?? "",
        role: d.role ?? "", results: d.results ?? "", organs: d.organs ?? [], recordIds: d.record_ids ?? [],
        timeline: (d.project_updates ?? []).map((u: { happened_at: string; label: string; source_url: string }) => ({ date: u.happened_at, label: u.label, source: u.source_url })),
        documents: seed?.documents ?? [], newsSlugs: seed?.newsSlugs ?? [], featured: d.featured,
      } as Project;
    });
  }, PROJECTS);
}

export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}

/** Registros ligados a um projeto: lista explícita + regra temática. */
export async function getProjectRecords(p: Project) {
  const rs = await getRecords();
  const rule = PROJECT_RECORD_RULES[p.slug];
  return rs.filter((r) => p.recordIds.includes(r.id) || (rule ? rule(r) && !r.preMandate : false));
}

export async function getEvents(): Promise<PublicEvent[]> {
  const list = await fromDb(async () => {
    const { data, error } = await supabasePublic().from("events").select("*").order("start_date", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((d) => ({
      id: d.id, title: d.title, type: d.type, start: d.start_date, time: d.start_time ?? undefined, location: d.location,
      description: d.description ?? undefined, sourceUrl: d.source_url ?? undefined,
    })) as PublicEvent[];
  }, EVENTS);
  return [...list].sort((a, b) => b.start.localeCompare(a.start));
}
