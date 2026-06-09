"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { experienceRepo } from "@/handlers/firebase/repo/experienceRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { Experience } from "@/types/professional";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.experience);
  revalidatePath("/");
}

export async function createExperience(
  data: Omit<Experience, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await experienceRepo.list());
  await experienceRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateExperience(
  id: string,
  data: Partial<Omit<Experience, "id">>,
) {
  await requireAdminSession();
  await experienceRepo.update(id, data);
  await revalidate();
}

export async function deleteExperience(id: string) {
  await requireAdminSession();
  await experienceRepo.remove(id);
  await revalidate();
}

export async function setExperiencePublished(id: string, published: boolean) {
  await requireAdminSession();
  await experienceRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderExperience(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => experienceRepo.reorder(id, index)),
  );
  await revalidate();
}
