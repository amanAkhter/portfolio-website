"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { sectionsRepo } from "@/handlers/firebase/repo/sectionsRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { Section } from "@/types/section";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.sections);
  revalidatePath("/", "layout");
}

export async function createSection(
  data: Omit<Section, "id" | "order" | "enabled">,
) {
  await requireAdminSession();
  const order = nextOrder(await sectionsRepo.list());
  await sectionsRepo.create({ ...data, order, enabled: false });
  await revalidate();
}

export async function updateSection(
  id: string,
  data: Partial<Omit<Section, "id">>,
) {
  await requireAdminSession();
  await sectionsRepo.update(id, data);
  await revalidate();
}

export async function deleteSection(id: string) {
  await requireAdminSession();
  await sectionsRepo.remove(id);
  await revalidate();
}

export async function setSectionEnabled(id: string, enabled: boolean) {
  await requireAdminSession();
  await sectionsRepo.setEnabled(id, enabled);
  await revalidate();
}

export async function reorderSections(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => sectionsRepo.reorder(id, index)),
  );
  await revalidate();
}
