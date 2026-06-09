import type { Metadata } from "next";
import { EducationManager } from "@/components/admin/education/EducationManager";
import { educationRepo } from "@/handlers/firebase/repo/educationRepo";

export const metadata: Metadata = {
  title: "Education — Admin",
};

export default async function AdminEducationPage() {
  const items = await educationRepo.list();
  return <EducationManager initial={items} />;
}
