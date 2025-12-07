import { COLLECTIONS } from "@/constants";
import type { PersonalProfile } from "@/types/personal";
import { createSingletonRepo } from "./_shared/singletonRepo";

export const personalProfileRepo = createSingletonRepo<PersonalProfile>(
  COLLECTIONS.personalProfile,
);
