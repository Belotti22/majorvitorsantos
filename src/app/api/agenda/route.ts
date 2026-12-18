import { getEvents } from "@/lib/repo";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
const d = (iso: string) => iso.replace(/-/g, "");

/** Exporta um compromisso público (ou todos) em formato iCalendar (.ics). */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  const events = (await getEvents()).filter((e) => !id || e.id === id);
  if (!events.length) return new Response("Compromisso não encontrado", { status: 404 });
  const now = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Portal Major Vitor Santos//Agenda//PT-BR", "CALSCALE:GREGORIAN"];
  for (const e of events) {
    const next = new Date(`${e.end ?? e.start}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}@major-vitor-santos-portal`,
      `DTSTAMP:${now}`,
      `DTSTART;VALUE=DATE:${d(e.start)}`,
      `DTEND;VALUE=DATE:${d(next.toISOString().slice(0, 10))}`,
      `SUMMARY:${esc(e.title)}`,
      `LOCATION:${esc(e.location)}`,
      ...(e.description || e.sourceUrl ? [`DESCRIPTION:${esc([e.time ? `Horário: ${e.time}` : "", e.description ?? "", e.sourceUrl ? `Fonte: ${e.sourceUrl}` : ""].filter(Boolean).join("\n"))}`] : []),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return new Response(lines.join("\r\n"), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${id ?? "agenda"}-major-vitor-santos.ics"` },
  });
}
