import { CATEGORY_LABELS, STAGE_LABELS, mandateRecords, neighborhoods } from "./legislative";
import type { LegislativeRecord } from "./types";

export interface Indicator {
  key: string;
  label: string;
  value: number;
  hint: string;
  href: string;
}

/** Todos os indicadores são calculados a partir dos registros; nenhum número é fixo no código. */
export function computeIndicators(rs: LegislativeRecord[] = mandateRecords): Indicator[] {
  const count = (fn: (r: LegislativeRecord) => boolean) => rs.filter(fn).length;
  const bairros = new Set(rs.filter((r) => r.neighborhood && (r.kind === "indicacao" || r.kind === "requerimento")).map((r) => r.neighborhood));
  return [
    { key: "pl", label: "Projetos de lei", value: count((r) => r.kind === "projeto_lei"), hint: "Autoria individual ou coletiva, incluindo substitutivos de comissão", href: "/atividade-legislativa?tipo=projeto_lei" },
    { key: "ind", label: "Indicações", value: count((r) => r.kind === "indicacao"), hint: "Sugestões formais ao Executivo; a execução depende da Prefeitura", href: "/atividade-legislativa?tipo=indicacao" },
    { key: "req", label: "Requerimentos", value: count((r) => r.kind === "requerimento"), hint: "Pedidos de informação e providências (art. 58 da LOM e outros)", href: "/atividade-legislativa?tipo=requerimento" },
    { key: "moc", label: "Moções", value: count((r) => r.kind === "mocao"), hint: "Moções de apoio, aplauso ou repúdio subscritas pelo vereador", href: "/atividade-legislativa?tipo=mocao" },
    { key: "lei", label: "Leis de autoria ou coautoria", value: count((r) => r.stage === "lei"), hint: "Projetos convertidos em lei (sancionada ou promulgada)", href: "/atividade-legislativa?situacao=lei" },
    { key: "bairros", label: "Bairros citados em pedidos", value: bairros.size, hint: "Bairros identificados nas ementas de indicações e requerimentos", href: "/bairros" },
  ];
}

export function byMonth(rs: LegislativeRecord[]) {
  const map = new Map<string, Record<string, number>>();
  for (const r of rs) {
    const k = r.date.slice(0, 7);
    const row = map.get(k) ?? {};
    row[r.kind] = (row[r.kind] ?? 0) + 1;
    row.total = (row.total ?? 0) + 1;
    map.set(k, row);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({ month, ...v }));
}

export function byCategory(rs: LegislativeRecord[]) {
  const c: Record<string, number> = {};
  for (const r of rs) c[r.category] = (c[r.category] ?? 0) + 1;
  return Object.entries(c)
    .map(([key, value]) => ({ key, label: CATEGORY_LABELS[key] ?? key, value }))
    .sort((a, b) => b.value - a.value);
}

export function byStage(rs: LegislativeRecord[]) {
  const c: Record<string, number> = {};
  for (const r of rs) c[r.stage] = (c[r.stage] ?? 0) + 1;
  return Object.entries(c)
    .map(([key, value]) => ({ key, label: STAGE_LABELS[key as keyof typeof STAGE_LABELS] ?? key, value }))
    .sort((a, b) => b.value - a.value);
}

export function byNeighborhood(rs: LegislativeRecord[]) {
  const c = new Map<string, { name: string; slug: string; total: number; kinds: Record<string, number>; categories: Record<string, number>; last: string }>();
  for (const r of rs) {
    if (!r.neighborhood || !r.neighborhoodSlug) continue;
    const e = c.get(r.neighborhoodSlug) ?? { name: r.neighborhood, slug: r.neighborhoodSlug, total: 0, kinds: {}, categories: {}, last: "" };
    e.total++;
    e.kinds[r.kind] = (e.kinds[r.kind] ?? 0) + 1;
    e.categories[r.category] = (e.categories[r.category] ?? 0) + 1;
    if (r.date > e.last) e.last = r.date;
    c.set(r.neighborhoodSlug, e);
  }
  return [...c.values()]
    .map((e) => {
      const g = neighborhoods.find((n) => n.slug === e.slug);
      return { ...e, lat: g?.lat ?? null, lng: g?.lng ?? null };
    })
    .sort((a, b) => b.total - a.total);
}

export function byYear(rs: LegislativeRecord[]) {
  const c: Record<string, Record<string, number>> = {};
  for (const r of rs) {
    const y = String(r.year);
    c[y] ??= { total: 0 };
    c[y].total++;
    c[y][r.kind] = (c[y][r.kind] ?? 0) + 1;
  }
  return Object.entries(c).sort(([a], [b]) => a.localeCompare(b)).map(([year, v]) => ({ year, ...v }));
}

export function authorship(rs: LegislativeRecord[]) {
  return [
    { key: "individual", label: "Autoria individual", value: rs.filter((r) => r.authorship === "individual").length },
    { key: "coletiva", label: "Autoria coletiva (com outros vereadores)", value: rs.filter((r) => r.authorship === "coletiva").length },
  ];
}
