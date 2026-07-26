import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/siteConfig";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import { getProfessionalData } from "@/lib/content/getProfessionalData";
import { getProjectSlug } from "@/lib/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/projects`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  if (!hasFirebaseAdminCredentials()) {
    return entries;
  }

  const professional = await getProfessionalData().catch(() => null);
  if (!professional) return entries;

  for (const project of professional.projects) {
    const slug = getProjectSlug(project.name);
    if (!slug) continue;
    entries.push({
      url: `${siteUrl}/projects/${slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}
