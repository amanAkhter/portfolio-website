import type { Metadata } from "next";
import { ProfessionalProfileManager } from "@/components/admin/professionalProfile/ProfessionalProfileManager";
import { professionalProfileRepo } from "@/handlers/firebase/repo/professionalProfileRepo";

export const metadata: Metadata = {
  title: "Professional profile — Admin",
};

export default async function AdminProfessionalProfilePage() {
  const profile = await professionalProfileRepo.get();
  return <ProfessionalProfileManager initial={profile} />;
}
