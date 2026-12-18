/**
 * Gera supabase/seed.sql a partir da base verificada (data/*.json e src/lib/content.ts).
 * Uso: npm run seed:build   (depois aplique o arquivo no SQL Editor do Supabase)
 */
import { writeFileSync } from "node:fs";
import { CATEGORY_LABELS, neighborhoods, records } from "../src/lib/legislative";
import { EVENTS, NEWS, PROJECTS, SITE } from "../src/lib/content";

const q = (v: unknown): string => {
  if (v === null || v === undefined || v === "") return "null";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (Array.isArray(v)) return v.length ? `array[${v.map(q).join(",")}]` : "'{}'";
  return `'${String(v).replace(/'/g, "''")}'`;
};
const rows = (table: string, cols: string[], data: unknown[][], conflict: string) =>
  data.length
    ? `insert into public.${table} (${cols.join(", ")}) values\n${data.map((r) => `  (${r.map(q).join(", ")})`).join(",\n")}\non conflict (${conflict}) do nothing;\n`
    : "";

const out: string[] = ["-- Gerado por scripts/build-seed.ts. Não edite à mão.", "begin;"];

out.push(rows("categories", ["key", "label", "sort"], Object.entries(CATEGORY_LABELS).map(([k, v], i) => [k, v, i]), "key"));
out.push(rows("neighborhoods", ["slug", "name", "lat", "lng", "geo_source"], neighborhoods.map((n) => [n.slug, n.name, n.lat, n.lng, n.geoSource]), "slug"));
out.push(rows("sources", ["name", "url", "kind", "notes"], [
  ["SPL Online — produção do autor", SITE.links.producao, "oficial", "Base das proposições (CSV)"],
  ["SPL Online — ficha do parlamentar", SITE.links.perfilCamara, "oficial", "Biografia e mandato"],
  ["Site atual do vereador", SITE.links.siteAtual, "gabinete", "Notícias do mandato"],
], "id"));
for (let i = 0; i < records.length; i += 200) {
  const chunk = records.slice(i, i + 200);
  out.push(rows("legislative_items",
    ["id", "kind", "type", "type_official", "number", "year", "process", "protocol", "date", "summary", "authorship", "situation", "phase", "sector", "stage", "stage_note", "law", "law_date", "category", "neighborhood_slug", "source_url", "verified_at", "status"],
    chunk.map((r) => [r.id, r.kind, r.type, r.typeOfficial, r.number, r.year, r.process, r.protocol, r.date, r.summary, r.authorship, r.situation, r.phase, r.sector, r.stage, r.stageNote, r.law, r.lawDate, r.category, r.neighborhoodSlug, r.sourceUrl, r.verifiedAt, "published"]),
    "id"));
  out.push(rows("legislative_authors", ["item_id", "author", "position"], chunk.flatMap((r) => r.authors.map((a, p) => [r.id, a, p])), "item_id, position"));
}
out.push(rows("projects",
  ["slug", "title", "category", "project_status", "status_note", "summary", "context", "problem", "objective", "proposal", "role", "results", "organs", "record_ids", "image_url", "image_alt", "featured", "status"],
  PROJECTS.map((p) => [p.slug, p.title, p.category, p.status, p.statusNote, p.summary, p.context, p.problem, p.objective, p.proposal, p.role, p.results, p.organs, p.recordIds, p.image?.src, p.image?.alt, p.featured, "published"]),
  "slug"));
out.push(rows("project_updates", ["project_slug", "happened_at", "label", "source_url"], PROJECTS.flatMap((p) => p.timeline.map((t) => [p.slug, t.date, t.label, t.source])), "id"));
out.push(rows("news",
  ["slug", "kind", "title", "outlet", "date", "category", "summary", "url", "related_record_ids", "related_projects", "status"],
  NEWS.map((n) => [n.slug, n.kind, n.title, n.outlet, n.date, n.category, n.summary, n.url, n.relatedRecordIds ?? [], n.relatedProjects ?? [], "published"]),
  "slug"));
out.push(rows("events", ["title", "type", "start_date", "start_time", "end_date", "location", "description", "source_url", "status"],
  EVENTS.map((e) => [e.title, e.type, e.start, e.time, e.end, e.location, e.description, e.sourceUrl, "published"]), "id"));
out.push("commit;");
writeFileSync("supabase/seed.sql", out.join("\n"));
console.log(`seed.sql: ${records.length} proposições, ${PROJECTS.length} iniciativas, ${NEWS.length} notícias, ${EVENTS.length} compromissos`);
