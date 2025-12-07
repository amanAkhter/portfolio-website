import { COLLECTIONS } from "@/constants";
import type { MusicEntry } from "@/types/personal";
import { createPublishableRepo } from "./_shared/publishableRepo";

export const musicRepo = createPublishableRepo<MusicEntry>(COLLECTIONS.music);
