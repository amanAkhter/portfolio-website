import type { Metadata } from "next";
import { FictionalInfluenceManager } from "@/components/admin/fictionalInfluences/FictionalInfluenceManager";
import { fictionalInfluencesRepo } from "@/handlers/firebase/repo/fictionalInfluencesRepo";

export const metadata: Metadata = {
  title: "Fictional influences — Admin",
};

export default async function AdminFictionalInfluencesPage() {
  const items = await fictionalInfluencesRepo.list();
  return <FictionalInfluenceManager initial={items} />;
}
