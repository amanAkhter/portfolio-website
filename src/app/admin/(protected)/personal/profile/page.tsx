import type { Metadata } from "next";
import { PersonalProfileManager } from "@/components/admin/personalProfile/PersonalProfileManager";
import { personalProfileRepo } from "@/handlers/firebase/repo/personalProfileRepo";

export const metadata: Metadata = {
  title: "Personal profile — Admin",
};

export default async function AdminPersonalProfilePage() {
  const profile = await personalProfileRepo.get();
  return <PersonalProfileManager initial={profile} />;
}
