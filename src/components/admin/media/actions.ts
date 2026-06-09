"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { deleteObject } from "@/handlers/cloudflare/services/r2Service";
import { mediaRepo } from "@/handlers/firebase/repo/mediaRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { Media } from "@/types/media";

// records the Firestore media/{id} doc once a file has already landed in R2
// via the presigned upload — the upload itself never touches this server
export async function recordMedia(data: Omit<Media, "id">): Promise<Media> {
  await requireAdminSession();
  const media = await mediaRepo.create(data);
  revalidatePath(ADMIN_ROUTES.media);
  return media;
}

export async function deleteMedia(id: string, r2Key: string) {
  await requireAdminSession();
  await Promise.all([mediaRepo.remove(id), deleteObject(r2Key)]);
  revalidatePath(ADMIN_ROUTES.media);
}
