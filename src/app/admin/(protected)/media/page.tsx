import type { Metadata } from "next";
import { MediaManager } from "@/components/admin/media/MediaManager";
import { mediaRepo } from "@/handlers/firebase/repo/mediaRepo";

export const metadata: Metadata = {
  title: "Media — Admin",
};

export default async function AdminMediaPage() {
  const items = await mediaRepo.list();
  return <MediaManager initial={items} />;
}
