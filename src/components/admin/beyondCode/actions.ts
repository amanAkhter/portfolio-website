"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { beyondCodeRepo } from "@/handlers/firebase/repo/beyondCodeRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { BeyondCodeEntry } from "@/types/personal";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.beyondCode);
  revalidatePath("/");
}

export async function createBeyondCodeEntry(
  data: Omit<BeyondCodeEntry, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await beyondCodeRepo.list());
  await beyondCodeRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateBeyondCodeEntry(
  id: string,
  data: Partial<Omit<BeyondCodeEntry, "id">>,
) {
  await requireAdminSession();
  await beyondCodeRepo.update(id, data);
  await revalidate();
}

export async function deleteBeyondCodeEntry(id: string) {
  await requireAdminSession();
  await beyondCodeRepo.remove(id);
  await revalidate();
}

export async function setBeyondCodeEntryPublished(
  id: string,
  published: boolean,
) {
  await requireAdminSession();
  await beyondCodeRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderBeyondCodeEntries(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => beyondCodeRepo.reorder(id, index)),
  );
  await revalidate();
}
