import { adminDb } from "@/handlers/firebase/services/firebaseAdmin";
import type { Orderable, Publishable } from "@/types/common";

type ContentDoc = Orderable & Publishable & { id: string };

// factory for the repeated get/list/create/update/remove/setPublished/reorder
// shape every published+ordered content collection needs.
// each collection still gets its own thin file under /repo so callers import
// a named, typed repo rather than this factory directly.
export function createPublishableRepo<T extends ContentDoc>(
  collectionName: string,
) {
  const collection = () => adminDb.collection(collectionName);

  return {
    async get(id: string): Promise<T | null> {
      const doc = await collection().doc(id).get();
      return doc.exists ? ({ id: doc.id, ...doc.data() } as T) : null;
    },

    async list(): Promise<T[]> {
      const snapshot = await collection().orderBy("order", "asc").get();
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as T);
    },

    async create(data: Omit<T, "id">): Promise<T> {
      const ref = await collection().add(data);
      return { id: ref.id, ...data } as T;
    },

    async update(id: string, data: Partial<Omit<T, "id">>): Promise<void> {
      await collection().doc(id).update(data);
    },

    async remove(id: string): Promise<void> {
      await collection().doc(id).delete();
    },

    async setPublished(id: string, published: boolean): Promise<void> {
      await collection().doc(id).update({ published });
    },

    async reorder(id: string, order: number): Promise<void> {
      await collection().doc(id).update({ order });
    },
  };
}
