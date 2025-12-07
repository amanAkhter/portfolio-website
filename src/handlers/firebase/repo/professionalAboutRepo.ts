import { COLLECTIONS } from "@/constants";
import type { ProfessionalAbout } from "@/types/professional";
import { createSingletonRepo } from "./_shared/singletonRepo";

export const professionalAboutRepo = createSingletonRepo<ProfessionalAbout>(
  COLLECTIONS.professionalAbout,
);
