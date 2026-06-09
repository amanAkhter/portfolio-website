"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { resumeRequestsRepo } from "@/handlers/firebase/repo/resumeRequestsRepo";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { ResumeRequestStatus } from "@/types/resume";
import type { ResumeFormValues } from "./resumeFormSchema";

export async function updateResume(data: ResumeFormValues) {
  await requireAdminSession();
  await siteConfigRepo.updateResume({
    ...data,
    updatedAt: new Date().toISOString(),
  });
  revalidatePath(ADMIN_ROUTES.siteResume);
  revalidatePath("/");
}

export async function updateResumeRequestStatus(
  id: string,
  status: ResumeRequestStatus,
) {
  await requireAdminSession();
  await resumeRequestsRepo.updateStatus(id, status);
  revalidatePath(ADMIN_ROUTES.resumeRequests);
}
