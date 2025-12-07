import { COLLECTIONS } from "@/constants";
import type { Book } from "@/types/personal";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const booksRepo = createPublishableRepo<Book>(COLLECTIONS.books);
