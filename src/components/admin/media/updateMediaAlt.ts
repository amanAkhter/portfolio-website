"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { mediaRepo } from "@/handlers/firebase/repo/mediaRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";

export async function updateMediaAlt(id: string, alt: string) {
  await requireAdminSession();
  await mediaRepo.update(id, { alt });
  revalidatePath(ADMIN_ROUTES.media);
}
