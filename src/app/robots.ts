import type { MetadataRoute } from "next";
import { SITE } from "@/lib/content";

export default function robots(): MetadataRoute.Robots {
  const prod = process.env.NEXT_PUBLIC_SITE_MODE === "production";
  if (!prod) return { rules: [{ userAgent: "*", disallow: "/" }] }; // piloto: não indexar
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }], sitemap: `${SITE.url}/sitemap.xml`, host: SITE.url };
}
