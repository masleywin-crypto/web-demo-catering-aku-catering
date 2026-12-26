import type { MetadataRoute } from "next";
import { SERVICE_DEFINITIONS } from "@/lib/constants";
import { getPublicCatalogData } from "@/lib/repositories";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticPaths = [
    "",
    "/about",
    "/services",
    "/menu",
    "/packages",
    "/kalkulator",
    "/gallery",
    "/faq",
    "/service-areas",
    "/contact",
    "/inquiry",
    "/privacy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${baseUrl}${p}`,
    changeFrequency: "weekly",
    priority: p === "" ? 1 : 0.7,
  }));

  for (const svc of SERVICE_DEFINITIONS) {
    entries.push({
      url: `${baseUrl}/services/${svc.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  try {
    const { menuItems } = await getPublicCatalogData();
    for (const m of menuItems) {
      entries.push({
        url: `${baseUrl}/menu/${m.slug}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch {
    // Fallback to static paths only if store read fails during build
  }

  return entries;
}
