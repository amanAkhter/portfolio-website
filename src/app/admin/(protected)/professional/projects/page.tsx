import type { Metadata } from "next";
import { ProjectManager } from "@/components/admin/projects/ProjectManager";
import { projectsRepo } from "@/handlers/firebase/repo/projectsRepo";

export const metadata: Metadata = {
  title: "Projects — Admin",
};

export default async function AdminProjectsPage() {
  const items = await projectsRepo.list();
  return <ProjectManager initial={items} />;
}
