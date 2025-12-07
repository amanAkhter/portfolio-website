import { COLLECTIONS } from "@/constants";
import type { ContactSettings } from "@/types/professional";
import { createSingletonRepo } from "./_shared/singletonRepo";

export const contactSettingsRepo = createSingletonRepo<ContactSettings>(
  COLLECTIONS.contactSettings,
);
