import type { Metadata } from "next";
import { SectionManager } from "@/components/admin/sections/SectionManager";
import { sectionsRepo } from "@/handlers/firebase/repo/sectionsRepo";

export const metadata: Metadata = {
  title: "Sections — Admin",
};

export default async function AdminSectionsPage() {
  const items = await sectionsRepo.list();
  return <SectionManager initial={items} />;
}
