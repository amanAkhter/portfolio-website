import type { Metadata } from "next";
import { ProfessionalAboutManager } from "@/components/admin/professionalAbout/ProfessionalAboutManager";
import { professionalAboutRepo } from "@/handlers/firebase/repo/professionalAboutRepo";

export const metadata: Metadata = {
  title: "About — Admin",
};

export default async function AdminProfessionalAboutPage() {
  const about = await professionalAboutRepo.get();
  return <ProfessionalAboutManager initial={about} />;
}
