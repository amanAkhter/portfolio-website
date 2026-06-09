"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { mindsetRepo } from "@/handlers/firebase/repo/mindsetRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { MindsetEntry } from "@/types/personal";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.mindset);
  revalidatePath("/");
}

export async function createMindsetEntry(
  data: Omit<MindsetEntry, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await mindsetRepo.list());
  await mindsetRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateMindsetEntry(
  id: string,
  data: Partial<Omit<MindsetEntry, "id">>,
) {
  await requireAdminSession();
  await mindsetRepo.update(id, data);
  await revalidate();
}

export async function deleteMindsetEntry(id: string) {
  await requireAdminSession();
  await mindsetRepo.remove(id);
  await revalidate();
}

export async function setMindsetEntryPublished(id: string, published: boolean) {
  await requireAdminSession();
  await mindsetRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderMindsetEntries(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => mindsetRepo.reorder(id, index)),
  );
  await revalidate();
}
