import { COLLECTIONS } from "@/constants";
import type { Education } from "@/types/professional";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const educationRepo = createPublishableRepo<Education>(
  COLLECTIONS.education,
);
