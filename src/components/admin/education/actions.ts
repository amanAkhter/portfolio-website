"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { educationRepo } from "@/handlers/firebase/repo/educationRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { Education } from "@/types/professional";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.education);
  revalidatePath("/");
}

export async function createEducation(
  data: Omit<Education, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await educationRepo.list());
  await educationRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateEducation(
  id: string,
  data: Partial<Omit<Education, "id">>,
) {
  await requireAdminSession();
  await educationRepo.update(id, data);
  await revalidate();
}

export async function deleteEducation(id: string) {
  await requireAdminSession();
  await educationRepo.remove(id);
  await revalidate();
}

export async function setEducationPublished(id: string, published: boolean) {
  await requireAdminSession();
  await educationRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderEducation(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => educationRepo.reorder(id, index)),
  );
  await revalidate();
}
