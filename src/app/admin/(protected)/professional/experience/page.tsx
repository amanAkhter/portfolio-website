import type { Metadata } from "next";
import { ExperienceManager } from "@/components/admin/experience/ExperienceManager";
import { experienceRepo } from "@/handlers/firebase/repo/experienceRepo";

export const metadata: Metadata = {
  title: "Experience — Admin",
};

export default async function AdminExperiencePage() {
  const items = await experienceRepo.list();
  return <ExperienceManager initial={items} />;
}
