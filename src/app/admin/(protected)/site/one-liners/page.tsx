import type { Metadata } from "next";
import { SiteOneLinersManager } from "@/components/admin/siteOneLiners/SiteOneLinersManager";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";

export const metadata: Metadata = {
  title: "One-liners — Admin",
};

export default async function AdminSiteOneLinersPage() {
  const oneLiners = await siteConfigRepo.getOneLiners();
  return <SiteOneLinersManager initial={oneLiners} />;
}
