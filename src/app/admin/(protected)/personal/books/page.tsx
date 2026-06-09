import type { Metadata } from "next";
import { BookManager } from "@/components/admin/books/BookManager";
import { booksRepo } from "@/handlers/firebase/repo/booksRepo";

export const metadata: Metadata = {
  title: "Books — Admin",
};

export default async function AdminBooksPage() {
  const items = await booksRepo.list();
  return <BookManager initial={items} />;
}
