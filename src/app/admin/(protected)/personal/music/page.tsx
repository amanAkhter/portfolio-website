import type { Metadata } from "next";
import { MusicManager } from "@/components/admin/music/MusicManager";
import { musicRepo } from "@/handlers/firebase/repo/musicRepo";

export const metadata: Metadata = {
  title: "Music — Admin",
};

export default async function AdminMusicPage() {
  const items = await musicRepo.list();
  return <MusicManager initial={items} />;
}
