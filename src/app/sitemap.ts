import type { MetadataRoute } from "next";
import { built } from "@/lib/build";
import { caseSlugs } from "@/lib/cases";
import { siteUrl } from "@/lib/site";

/* Every public route (brief section 5). /studio stays out while it is off,
   and so do study pages until one ships. */
const routes = ["/", ...caseSlugs.map((s) => `/work/${s}`), "/pieces/integer-hull", "/cv", "/colophon"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: built,
    changeFrequency: "monthly" as const,
    priority: route === "/" ? 1 : route.startsWith("/work/") ? 0.8 : 0.6,
  }));
}
