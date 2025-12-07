import { SINGLETON_DOC_ID } from "@/constants";
import { adminDb } from "@/handlers/firebase/services/firebaseAdmin";

// singleton collections (professional_profile/main, contact_settings/main,
// etc.) have exactly one doc, always seeded — no list/create/remove/
// publish/reorder semantics apply, so get/update is the whole surface
export function createSingletonRepo<T>(collectionName: string) {
  const doc = () => adminDb.collection(collectionName).doc(SINGLETON_DOC_ID);

  return {
    async get(): Promise<T | null> {
      const snapshot = await doc().get();
      return snapshot.exists ? (snapshot.data() as T) : null;
    },

    async update(data: Partial<T>): Promise<void> {
      await doc().set(data, { merge: true });
    },
  };
}
