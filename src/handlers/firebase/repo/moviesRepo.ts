import { COLLECTIONS } from "@/constants";
import type { Movie } from "@/types/personal";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const moviesRepo = createPublishableRepo<Movie>(COLLECTIONS.movies);
