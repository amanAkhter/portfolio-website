import { COLLECTIONS } from "@/constants";
import type { FictionalInfluence } from "@/types/personal";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const fictionalInfluencesRepo =
  createPublishableRepo<FictionalInfluence>(COLLECTIONS.fictionalInfluences);
