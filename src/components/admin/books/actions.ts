"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/constants";
import { nextOrder } from "@/handlers/firebase/repo/_shared/nextOrder";
import { booksRepo } from "@/handlers/firebase/repo/booksRepo";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import type { Book } from "@/types/personal";

async function revalidate() {
  revalidatePath(ADMIN_ROUTES.books);
  revalidatePath("/");
}

export async function createBook(
  data: Omit<Book, "id" | "order" | "published">,
) {
  await requireAdminSession();
  const order = nextOrder(await booksRepo.list());
  await booksRepo.create({ ...data, order, published: false });
  await revalidate();
}

export async function updateBook(id: string, data: Partial<Omit<Book, "id">>) {
  await requireAdminSession();
  await booksRepo.update(id, data);
  await revalidate();
}

export async function deleteBook(id: string) {
  await requireAdminSession();
  await booksRepo.remove(id);
  await revalidate();
}

export async function setBookPublished(id: string, published: boolean) {
  await requireAdminSession();
  await booksRepo.setPublished(id, published);
  await revalidate();
}

export async function reorderBooks(orderedIds: string[]) {
  await requireAdminSession();
  await Promise.all(
    orderedIds.map((id, index) => booksRepo.reorder(id, index)),
  );
  await revalidate();
}
