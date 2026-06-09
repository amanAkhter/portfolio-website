import type { Metadata } from "next";
import { BeyondCodeManager } from "@/components/admin/beyondCode/BeyondCodeManager";
import { beyondCodeRepo } from "@/handlers/firebase/repo/beyondCodeRepo";

export const metadata: Metadata = {
  title: "Beyond the code — Admin",
};

export default async function AdminBeyondCodePage() {
  const items = await beyondCodeRepo.list();
  return <BeyondCodeManager initial={items} />;
}
