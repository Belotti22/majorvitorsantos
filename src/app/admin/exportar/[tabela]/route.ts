import { NextResponse } from "next/server";
import { getStaff } from "@/lib/admin/session";
import { TABLES } from "@/lib/admin/tables";

const esc = (v: unknown) => {
  const s = v == null ? "" : Array.isArray(v) ? v.join("; ") : typeof v === "object" ? JSON.stringify(v) : String(v);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function GET(_: Request, ctx: RouteContext<"/admin/exportar/[tabela]">) {
  const { tabela } = await ctx.params;
  const cfg = TABLES[tabela];
  const s = await getStaff();
  if (!s?.profile) return new NextResponse("Não autorizado", { status: 401 });
  if (!cfg) return new NextResponse("Tabela inválida", { status: 404 });
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await s.sb.from(cfg.table).select("*").range(from, from + 999);
    if (error) return new NextResponse(error.message, { status: 500 });
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const cols = rows[0] ? Object.keys(rows[0]) : [];
  const body = "\uFEFF" + [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\r\n");
  return new NextResponse(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${cfg.table}.csv"`, "Cache-Control": "no-store" } });
}
