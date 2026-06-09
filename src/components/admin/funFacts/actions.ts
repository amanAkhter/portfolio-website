"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { funFactsRepo } from "@/handlers/firebase/repo/funFactsRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { FunFact } from "@/types/personal";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.funFacts);
  revalidatePath("/");
}

export async function createFunFact(
  data: Omit<FunFact, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await funFactsRepo.list());
  await funFactsRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateFunFact(
  id: string,
  data: Partial<Omit<FunFact, "id">>,
) {
  await requireAdminSession();
  await funFactsRepo.update(id, data);
  await revalidate();
}

export async function deleteFunFact(id: string) {
  await requireAdminSession();
  await funFactsRepo.remove(id);
  await revalidate();
}

export async function setFunFactPublished(id: string, published: boolean) {
  await requireAdminSession();
  await funFactsRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderFunFacts(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => funFactsRepo.reorder(id, index)),
  );
  await revalidate();
}
