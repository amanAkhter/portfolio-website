"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { professionalAboutRepo } from "@/handlers/firebase/repo/professionalAboutRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { ProfessionalAbout } from "@/types/professional";

export async function updateProfessionalAbout(data: ProfessionalAbout) {
  await requireAdminSession();
  await professionalAboutRepo.update(data);
  revalidatePath(ADMIN_ROUTES.professionalAbout);
  revalidatePath("/");
}
