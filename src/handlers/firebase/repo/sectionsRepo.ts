import { COLLECTIONS } from "@/constants";
import { adminDb } from "@/handlers/firebase/services/firebaseAdmin";
import type { Section } from "@/types/section";

// sections use `enabled`, not `published` — the shared publishable factory
// doesn't fit, so this repo is hand-written instead of generated
const collection = () => adminDb.collection(COLLECTIONS.sections);

export const sectionsRepo = {
  async get(id: string): Promise<Section | null> {
    const doc = await collection().doc(id).get();
    return doc.exists ? ({ id: doc.id, ...doc.data() } as Section) : null;
  },

  async list(): Promise<Section[]> {
    const snapshot = await collection().orderBy("order", "asc").get();
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() }) as Section,
    );
  },

  async create(data: Omit<Section, "id">): Promise<Section> {
    const ref = await collection().add(data);
    return { id: ref.id, ...data } as Section;
  },

  async update(id: string, data: Partial<Omit<Section, "id">>): Promise<void> {
    await collection().doc(id).update(data);
  },

  async remove(id: string): Promise<void> {
    await collection().doc(id).delete();
  },

  async setEnabled(id: string, enabled: boolean): Promise<void> {
    await collection().doc(id).update({ enabled });
  },

  async reorder(id: string, order: number): Promise<void> {
    await collection().doc(id).update({ order });
  },
};
