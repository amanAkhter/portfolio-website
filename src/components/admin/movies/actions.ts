"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { moviesRepo } from "@/handlers/firebase/repo/moviesRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { Movie } from "@/types/personal";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.movies);
  revalidatePath("/");
}

export async function createMovie(
  data: Omit<Movie, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await moviesRepo.list());
  await moviesRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateMovie(
  id: string,
  data: Partial<Omit<Movie, "id">>,
) {
  await requireAdminSession();
  await moviesRepo.update(id, data);
  await revalidate();
}

export async function deleteMovie(id: string) {
  await requireAdminSession();
  await moviesRepo.remove(id);
  await revalidate();
}

export async function setMoviePublished(id: string, published: boolean) {
  await requireAdminSession();
  await moviesRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderMovies(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => moviesRepo.reorder(id, index)),
  );
  await revalidate();
}
