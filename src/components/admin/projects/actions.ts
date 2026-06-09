"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { projectsRepo } from "@/handlers/firebase/repo/projectsRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { Project } from "@/types/professional";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.projects);
  revalidatePath("/");
  revalidatePath("/projects", "layout");
  revalidatePath("/sitemap.xml");
}

export async function createProject(
  data: Omit<Project, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await projectsRepo.list());
  await projectsRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateProject(
  id: string,
  data: Partial<Omit<Project, "id">>,
) {
  await requireAdminSession();
  await projectsRepo.update(id, data);
  await revalidate();
}

export async function deleteProject(id: string) {
  await requireAdminSession();
  await projectsRepo.remove(id);
  await revalidate();
}

export async function setProjectPublished(id: string, published: boolean) {
  await requireAdminSession();
  await projectsRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderProjects(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => projectsRepo.reorder(id, index)),
  );
  await revalidate();
}
