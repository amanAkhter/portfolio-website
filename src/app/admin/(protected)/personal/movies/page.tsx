import type { Metadata } from "next";
import { MovieManager } from "@/components/admin/movies/MovieManager";
import { moviesRepo } from "@/handlers/firebase/repo/moviesRepo";

export const metadata: Metadata = {
  title: "Movies — Admin",
};

export default async function AdminMoviesPage() {
  const items = await moviesRepo.list();
  return <MovieManager initial={items} />;
}
