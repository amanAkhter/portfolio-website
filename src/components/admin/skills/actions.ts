"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { skillsRepo } from "@/handlers/firebase/repo/skillsRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { Skill } from "@/types/professional";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.skills);
  revalidatePath("/");
}

export async function createSkill(
  data: Omit<Skill, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await skillsRepo.list());
  await skillsRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateSkill(
  id: string,
  data: Partial<Omit<Skill, "id">>,
) {
  await requireAdminSession();
  await skillsRepo.update(id, data);
  await revalidate();
}

export async function deleteSkill(id: string) {
  await requireAdminSession();
  await skillsRepo.remove(id);
  await revalidate();
}

export async function setSkillPublished(id: string, published: boolean) {
  await requireAdminSession();
  await skillsRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderSkills(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => skillsRepo.reorder(id, index)),
  );
  await revalidate();
}
