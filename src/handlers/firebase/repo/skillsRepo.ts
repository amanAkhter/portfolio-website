import { COLLECTIONS } from "@/constants";
import type { Skill } from "@/types/professional";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const skillsRepo = createPublishableRepo<Skill>(COLLECTIONS.skills);
