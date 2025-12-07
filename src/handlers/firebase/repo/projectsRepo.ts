import { COLLECTIONS } from "@/constants";
import type { Project } from "@/types/professional";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const projectsRepo = createPublishableRepo<Project>(
  COLLECTIONS.projects,
);
