"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { musicRepo } from "@/handlers/firebase/repo/musicRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { MusicEntry } from "@/types/personal";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.music);
  revalidatePath("/");
}

export async function createMusicEntry(
  data: Omit<MusicEntry, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await musicRepo.list());
  await musicRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateMusicEntry(
  id: string,
  data: Partial<Omit<MusicEntry, "id">>,
) {
  await requireAdminSession();
  await musicRepo.update(id, data);
  await revalidate();
}

export async function deleteMusicEntry(id: string) {
  await requireAdminSession();
  await musicRepo.remove(id);
  await revalidate();
}

export async function setMusicEntryPublished(id: string, published: boolean) {
  await requireAdminSession();
  await musicRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderMusicEntries(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => musicRepo.reorder(id, index)),
  );
  await revalidate();
}
