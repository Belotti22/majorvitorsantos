import { getRecords } from "@/lib/repo";
import { applyFilters, parseFilters } from "@/lib/filters";
import { CATEGORY_LABELS, STAGE_LABELS } from "@/lib/legislative";

export const revalidate = 3600;

const esc = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // neutraliza fórmulas em planilhas (CSV injection)
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const f = parseFilters(Object.fromEntries(url.searchParams));
  const rs = applyFilters(await getRecords(), f);
  const head = ["id_spl", "tipo", "numero", "ano", "processo", "data_protocolo", "ementa", "autores", "autoria", "tema", "bairro", "situacao_oficial", "fase", "etapa_portal", "lei", "fonte", "verificado_em"];
  const lines = rs.map((r) =>
    [r.id, r.typeOfficial, r.number, r.year, r.process, r.date, r.summary, r.authors.join("; "), r.authorship, CATEGORY_LABELS[r.category] ?? r.category, r.neighborhood, r.situation, r.phase, STAGE_LABELS[r.stage], r.law, r.sourceUrl, r.verifiedAt]
      .map(esc)
      .join(","),
  );
  const body = "\uFEFF" + [head.join(","), ...lines].join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="proposicoes-major-vitor-santos.csv"`,
    },
  });
}
