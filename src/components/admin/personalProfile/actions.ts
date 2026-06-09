"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { personalProfileRepo } from "@/handlers/firebase/repo/personalProfileRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { PersonalProfile } from "@/types/personal";

export async function updatePersonalProfile(data: PersonalProfile) {
  await requireAdminSession();
  await personalProfileRepo.update(data);
  revalidatePath(ADMIN_ROUTES.personalProfile);
  revalidatePath("/");
}
