import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/* Routes are added here as each page lands (brief section 5). */
const routes = ["/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: "monthly" as const,
    priority: route === "/" ? 1 : 0.7,
  }));
}
