import type { Metadata } from "next";
import { SkillManager } from "@/components/admin/skills/SkillManager";
import { skillsRepo } from "@/handlers/firebase/repo/skillsRepo";

export const metadata: Metadata = {
  title: "Skills — Admin",
};

export default async function AdminSkillsPage() {
  const items = await skillsRepo.list();
  return <SkillManager initial={items} />;
}
