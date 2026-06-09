import type { Metadata } from "next";
import { SiteHeroManager } from "@/components/admin/siteHero/SiteHeroManager";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";

export const metadata: Metadata = {
  title: "Hero — Admin",
};

export default async function AdminSiteHeroPage() {
  const hero = await siteConfigRepo.getHero();
  return <SiteHeroManager initial={hero} />;
}
