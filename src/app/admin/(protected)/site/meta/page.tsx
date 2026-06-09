import type { Metadata } from "next";
import { SiteMetaManager } from "@/components/admin/siteMeta/SiteMetaManager";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";

export const metadata: Metadata = {
  title: "Site meta — Admin",
};

export default async function AdminSiteMetaPage() {
  const meta = await siteConfigRepo.getMeta();
  return <SiteMetaManager initial={meta} />;
}
