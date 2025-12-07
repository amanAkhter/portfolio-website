import { COLLECTIONS, SITE_CONFIG_DOCS } from "@/constants";
import { adminDb } from "@/handlers/firebase/services/firebaseAdmin";
import type {
  SiteConfigHero,
  SiteConfigMeta,
  SiteConfigModeSwitch,
  SiteConfigOneLiners,
  SiteConfigResume,
} from "@/types/site";

const collection = () => adminDb.collection(COLLECTIONS.siteConfig);

async function getDoc<T>(docId: string): Promise<T | null> {
  const snapshot = await collection().doc(docId).get();
  return snapshot.exists ? (snapshot.data() as T) : null;
}

async function updateDoc<T>(docId: string, data: Partial<T>): Promise<void> {
  await collection().doc(docId).set(data, { merge: true });
}

export const siteConfigRepo = {
  getHero: () => getDoc<SiteConfigHero>(SITE_CONFIG_DOCS.hero),
  updateHero: (data: Partial<SiteConfigHero>) =>
    updateDoc(SITE_CONFIG_DOCS.hero, data),

  getMeta: () => getDoc<SiteConfigMeta>(SITE_CONFIG_DOCS.meta),
  updateMeta: (data: Partial<SiteConfigMeta>) =>
    updateDoc(SITE_CONFIG_DOCS.meta, data),

  getOneLiners: () => getDoc<SiteConfigOneLiners>(SITE_CONFIG_DOCS.oneLiners),
  updateOneLiners: (data: Partial<SiteConfigOneLiners>) =>
    updateDoc(SITE_CONFIG_DOCS.oneLiners, data),

  getModeSwitch: () =>
    getDoc<SiteConfigModeSwitch>(SITE_CONFIG_DOCS.modeSwitch),
  updateModeSwitch: (data: Partial<SiteConfigModeSwitch>) =>
    updateDoc(SITE_CONFIG_DOCS.modeSwitch, data),

  getResume: () => getDoc<SiteConfigResume>(SITE_CONFIG_DOCS.resume),
  updateResume: (data: Partial<SiteConfigResume>) =>
    updateDoc(SITE_CONFIG_DOCS.resume, data),
};
