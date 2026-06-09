import type { Metadata } from "next";
import { ResumeRequestsManager } from "@/components/admin/resume/ResumeRequestsManager";
import { resumeRequestsRepo } from "@/handlers/firebase/repo/resumeRequestsRepo";

export const metadata: Metadata = {
  title: "Résumé requests — Admin",
};

export default async function AdminResumeRequestsPage() {
  const items = await resumeRequestsRepo.list();
  return <ResumeRequestsManager initial={items} />;
}
