import type { Metadata } from "next";
import { ResumeManager } from "@/components/admin/resume/ResumeManager";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";

export const metadata: Metadata = {
  title: "Résumé — Admin",
};

export default async function AdminSiteResumePage() {
  const resume = await siteConfigRepo.getResume();
  return <ResumeManager initial={resume} />;
}
