"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { fictionalInfluencesRepo } from "@/handlers/firebase/repo/fictionalInfluencesRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { FictionalInfluence } from "@/types/personal";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.fictionalInfluences);
  revalidatePath("/");
}

export async function createFictionalInfluence(
  data: Omit<FictionalInfluence, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await fictionalInfluencesRepo.list());
  await fictionalInfluencesRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateFictionalInfluence(
  id: string,
  data: Partial<Omit<FictionalInfluence, "id">>,
) {
  await requireAdminSession();
  await fictionalInfluencesRepo.update(id, data);
  await revalidate();
}

export async function deleteFictionalInfluence(id: string) {
  await requireAdminSession();
  await fictionalInfluencesRepo.remove(id);
  await revalidate();
}

export async function setFictionalInfluencePublished(
  id: string,
  published: boolean,
) {
  await requireAdminSession();
  await fictionalInfluencesRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderFictionalInfluences(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => fictionalInfluencesRepo.reorder(id, index)),
  );
  await revalidate();
}
