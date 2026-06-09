"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { professionalProfileRepo } from "@/handlers/firebase/repo/professionalProfileRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { ProfessionalProfile } from "@/types/professional";

export async function updateProfessionalProfile(data: ProfessionalProfile) {
  await requireAdminSession();
  await professionalProfileRepo.update(data);
  revalidatePath(ADMIN_ROUTES.professionalProfile);
  revalidatePath("/");
}
