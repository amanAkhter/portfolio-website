"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { SiteConfigModeSwitch } from "@/types/site";

export async function updateSiteModeSwitch(data: SiteConfigModeSwitch) {
  await requireAdminSession();
  await siteConfigRepo.updateModeSwitch(data);
  revalidatePath(ADMIN_ROUTES.siteModeSwitch);
  revalidatePath("/", "layout");
}
