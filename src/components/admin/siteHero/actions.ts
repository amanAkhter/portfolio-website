"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { SiteConfigHero } from "@/types/site";

export async function updateSiteHero(data: SiteConfigHero) {
  await requireAdminSession();
  await siteConfigRepo.updateHero(data);
  revalidatePath(ADMIN_ROUTES.siteHero);
  revalidatePath("/");
}
