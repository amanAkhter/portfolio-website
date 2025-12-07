import { COLLECTIONS } from "@/constants";
import type { MindsetEntry } from "@/types/personal";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const mindsetRepo = createPublishableRepo<MindsetEntry>(
  COLLECTIONS.mindset,
);
