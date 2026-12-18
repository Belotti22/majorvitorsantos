import type { MetadataRoute } from "next";
import { SITE } from "@/lib/content";
import { getNews, getProjects, getRecords } from "@/lib/repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE.url;
  const statics = ["", "/sobre", "/atividade-legislativa", "/mandato-em-numeros", "/projetos", "/noticias", "/bairros", "/transparencia", "/agenda", "/contato", "/privacidade", "/acessibilidade"];
  const [rs, news, projects] = await Promise.all([getRecords(), getNews(), getProjects()]);
  return [
    ...statics.map((p) => ({ url: `${base}${p}`, lastModified: SITE.updatedAt, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...projects.map((p) => ({ url: `${base}/projetos/${p.slug}`, priority: 0.7 })),
    ...news.map((n) => ({ url: `${base}/noticias/${n.slug}`, lastModified: n.date, priority: 0.6 })),
    ...rs.filter((r) => !r.preMandate).map((r) => ({ url: `${base}/atividade-legislativa/${r.id}`, lastModified: r.verifiedAt, priority: 0.5 })),
  ];
}
