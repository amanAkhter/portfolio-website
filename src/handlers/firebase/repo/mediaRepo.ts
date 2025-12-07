import { COLLECTIONS } from "@/constants";
import { adminDb } from "@/handlers/firebase/services/firebaseAdmin";
import type { Media } from "@/types/media";

// media has no published/order fields — no setPublished/reorder
const collection = () => adminDb.collection(COLLECTIONS.media);

export const mediaRepo = {
  async get(id: string): Promise<Media | null> {
    const doc = await collection().doc(id).get();
    return doc.exists ? ({ id: doc.id, ...doc.data() } as Media) : null;
  },

  async list(): Promise<Media[]> {
    const snapshot = await collection().orderBy("createdAt", "desc").get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Media);
  },

  async create(data: Omit<Media, "id">): Promise<Media> {
    const ref = await collection().add(data);
    return { id: ref.id, ...data } as Media;
  },

  async update(id: string, data: Partial<Omit<Media, "id">>): Promise<void> {
    await collection().doc(id).update(data);
  },

  async remove(id: string): Promise<void> {
    await collection().doc(id).delete();
  },
};
