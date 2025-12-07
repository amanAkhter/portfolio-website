import { COLLECTIONS } from "@/constants";
import { adminDb } from "@/handlers/firebase/services/firebaseAdmin";
import type { Admin } from "@/types/admin";

// admins/{uid} — the allowlist doc itself. No list/publish/reorder surface,
// just the handful of operations the bootstrap and session flow need.
const collection = () => adminDb.collection(COLLECTIONS.admins);

export const adminRepo = {
  async get(uid: string): Promise<Admin | null> {
    const doc = await collection().doc(uid).get();
    return doc.exists ? ({ uid: doc.id, ...doc.data() } as Admin) : null;
  },

  async create(data: Admin): Promise<void> {
    await collection().doc(data.uid).set(data);
  },
};
