import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/it-services", changeFrequency: "monthly", priority: 0.9 },
    { path: "/marketing", changeFrequency: "monthly", priority: 0.8 },
    { path: "/development", changeFrequency: "monthly", priority: 0.8 },
    { path: "/ai-development", changeFrequency: "monthly", priority: 0.8 },
    { path: "/work", changeFrequency: "monthly", priority: 0.7 },
    { path: "/work/supatrade", changeFrequency: "monthly", priority: 0.6 },
    { path: "/work/caplant", changeFrequency: "yearly", priority: 0.6 },
    { path: "/work/tugam", changeFrequency: "yearly", priority: 0.6 },
    { path: "/about", changeFrequency: "yearly", priority: 0.6 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.7 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
  ];
  return pages.map((p) => ({ url: `${SITE_URL}${p.path}`, changeFrequency: p.changeFrequency, priority: p.priority }));
}
