"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { contactSettingsRepo } from "@/handlers/firebase/repo/contactSettingsRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { ContactSettings } from "@/types/professional";

export async function updateContactSettings(data: ContactSettings) {
  await requireAdminSession();
  await contactSettingsRepo.update(data);
  revalidatePath(ADMIN_ROUTES.contactSettings);
  revalidatePath("/");
}
