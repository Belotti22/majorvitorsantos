import type { LegislativeRecord } from "./types";

export interface RecordFilters {
  q?: string;
  tipo?: string;
  ano?: string;
  mes?: string;
  tema?: string;
  bairro?: string;
  situacao?: string;
  autoria?: string;
  numero?: string;
  periodo?: string; // "mandato" (padrão) | "todos"
  ordem?: string; // recentes | antigos | numero | relevancia
  pagina?: string;
  vista?: string; // cards | lista
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function parseFilters(sp: Record<string, string | string[] | undefined>): RecordFilters {
  const out: RecordFilters = {};
  for (const k of ["q", "tipo", "ano", "mes", "tema", "bairro", "situacao", "autoria", "numero", "periodo", "ordem", "pagina", "vista"] as const) {
    const v = sp[k];
    const s = Array.isArray(v) ? v[0] : v;
    if (s) out[k] = String(s).slice(0, 120);
  }
  return out;
}

export function applyFilters(rs: LegislativeRecord[], f: RecordFilters) {
  let out = f.periodo === "todos" ? rs : rs.filter((r) => !r.preMandate);
  if (f.tipo) out = out.filter((r) => r.kind === f.tipo);
  if (f.ano) out = out.filter((r) => r.date.startsWith(f.ano!));
  if (f.mes) out = out.filter((r) => r.date.slice(5, 7) === f.mes!.padStart(2, "0"));
  if (f.tema) out = out.filter((r) => r.category === f.tema);
  if (f.bairro) out = out.filter((r) => r.neighborhoodSlug === f.bairro);
  if (f.situacao) out = out.filter((r) => r.stage === f.situacao || r.situation.toLowerCase() === f.situacao);
  if (f.autoria) out = out.filter((r) => r.authorship === f.autoria);
  if (f.numero) out = out.filter((r) => String(r.number) === f.numero!.replace(/\D/g, "") || r.process.startsWith(f.numero!));
  let scores: Map<number, number> | null = null;
  if (f.q) {
    const terms = norm(f.q).split(/\s+/).filter((t) => t.length > 1);
    scores = new Map();
    out = out.filter((r) => {
      const hay = norm(`${r.summary} ${r.type} ${r.number}/${r.year} ${r.neighborhood ?? ""} ${r.law ?? ""}`);
      let s = 0;
      for (const t of terms) {
        if (!hay.includes(t)) return false;
        s += hay.split(t).length - 1;
      }
      scores!.set(r.id, s);
      return true;
    });
  }
  const ordem = f.ordem ?? (f.q ? "relevancia" : "recentes");
  out = [...out].sort((a, b) => {
    if (ordem === "antigos") return a.date.localeCompare(b.date) || a.id - b.id;
    if (ordem === "numero") return (b.year - a.year) || ((b.number ?? 0) - (a.number ?? 0));
    if (ordem === "relevancia" && scores) return (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0) || b.date.localeCompare(a.date);
    return b.date.localeCompare(a.date) || b.id - a.id;
  });
  return out;
}

export function toQuery(f: RecordFilters, patch: Partial<RecordFilters> = {}) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...f, ...patch })) if (v) p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
}
