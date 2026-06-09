import type { Metadata } from "next";
import { MindsetManager } from "@/components/admin/mindset/MindsetManager";
import { mindsetRepo } from "@/handlers/firebase/repo/mindsetRepo";

export const metadata: Metadata = {
  title: "Mindset — Admin",
};

export default async function AdminMindsetPage() {
  const items = await mindsetRepo.list();
  return <MindsetManager initial={items} />;
}
