import { COLLECTIONS } from "@/constants";
import type { Experience } from "@/types/professional";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const experienceRepo = createPublishableRepo<Experience>(
  COLLECTIONS.experience,
);
