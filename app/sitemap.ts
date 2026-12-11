import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { siteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return ["", "/workflow", "/sample", "/start", "/about", "/contact", "/privacy", "/terms"].map((path) => ({
    url: path ? `${base}${path}` : `${base}/`,
    lastModified: brand.policyDateIso,
  }));
}
