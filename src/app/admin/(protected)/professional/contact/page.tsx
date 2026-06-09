import type { Metadata } from "next";
import { ContactSettingsManager } from "@/components/admin/contactSettings/ContactSettingsManager";
import { contactSettingsRepo } from "@/handlers/firebase/repo/contactSettingsRepo";

export const metadata: Metadata = {
  title: "Contact — Admin",
};

export default async function AdminContactSettingsPage() {
  const settings = await contactSettingsRepo.get();
  return <ContactSettingsManager initial={settings} />;
}
