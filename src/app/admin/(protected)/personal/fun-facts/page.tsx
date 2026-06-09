import type { Metadata } from "next";
import { FunFactManager } from "@/components/admin/funFacts/FunFactManager";
import { funFactsRepo } from "@/handlers/firebase/repo/funFactsRepo";

export const metadata: Metadata = {
  title: "Fun facts — Admin",
};

export default async function AdminFunFactsPage() {
  const items = await funFactsRepo.list();
  return <FunFactManager initial={items} />;
}
