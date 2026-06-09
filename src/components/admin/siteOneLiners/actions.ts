"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";

export async function updateSiteOneLiners(items: string[]) {
  await requireAdminSession();
  await siteConfigRepo.updateOneLiners({ items });
  revalidatePath(ADMIN_ROUTES.siteOneLiners);
  revalidatePath("/", "layout");
}
