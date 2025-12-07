import { COLLECTIONS } from "@/constants";
import type { ProfessionalProfile } from "@/types/professional";
import { createSingletonRepo } from "./_shared/singletonRepo";

export const professionalProfileRepo = createSingletonRepo<ProfessionalProfile>(
  COLLECTIONS.professionalProfile,
);
