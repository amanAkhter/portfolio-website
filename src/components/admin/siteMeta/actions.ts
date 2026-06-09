"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { SiteConfigMeta } from "@/types/site";

export async function updateSiteMeta(data: SiteConfigMeta) {
  await requireAdminSession();
  await siteConfigRepo.updateMeta(data);
  revalidatePath(ADMIN_ROUTES.siteMeta);
  revalidatePath("/", "layout");
}
