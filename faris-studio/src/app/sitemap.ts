import type { MetadataRoute } from "next";
import { caseStudyProjects } from "@/content/projects";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/everything`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${site.url}/soc-sentinel`, changeFrequency: "monthly", priority: 0.7 },
    ...caseStudyProjects.map((p) => ({
      url: `${site.url}/projects/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
