import { COLLECTIONS } from "@/constants";
import type { BeyondCodeEntry } from "@/types/personal";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const beyondCodeRepo = createPublishableRepo<BeyondCodeEntry>(
  COLLECTIONS.beyondCode,
);
