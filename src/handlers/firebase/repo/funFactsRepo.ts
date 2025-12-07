import { COLLECTIONS } from "@/constants";
import type { FunFact } from "@/types/personal";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const funFactsRepo = createPublishableRepo<FunFact>(
  COLLECTIONS.funFacts,
);
