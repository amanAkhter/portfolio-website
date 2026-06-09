import type { Metadata } from "next";
import { SiteModeSwitchManager } from "@/components/admin/siteModeSwitch/SiteModeSwitchManager";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";

export const metadata: Metadata = {
  title: "Mode switch — Admin",
};

export default async function AdminSiteModeSwitchPage() {
  const modeSwitch = await siteConfigRepo.getModeSwitch();
  return <SiteModeSwitchManager initial={modeSwitch} />;
}
