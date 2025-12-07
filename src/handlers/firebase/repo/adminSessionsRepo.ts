import { ADMIN_SUBCOLLECTIONS, COLLECTIONS } from "@/constants";
import { adminDb } from "@/handlers/firebase/services/firebaseAdmin";
import type { AdminSession } from "@/types/admin";

// admins/{uid}/sessions/{sessionId} — per-device session ledger
// so a single session can be revoked without Firebase's all-or-nothing
// revokeRefreshTokens. `current` isn't stored — it's relative to whichever
// session is asking, so list() takes the caller's own sessionId and stamps
// it on at read time.
const collection = (uid: string) =>
  adminDb
    .collection(COLLECTIONS.admins)
    .doc(uid)
    .collection(ADMIN_SUBCOLLECTIONS.sessions);

export const adminSessionsRepo = {
  async get(uid: string, sessionId: string): Promise<AdminSession | null> {
    const doc = await collection(uid).doc(sessionId).get();
    return doc.exists
      ? ({ id: doc.id, ...doc.data(), current: false } as AdminSession)
      : null;
  },

  async list(uid: string, currentSessionId?: string): Promise<AdminSession[]> {
    const snapshot = await collection(uid)
      .orderBy("lastActiveAt", "desc")
      .get();
    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
          current: doc.id === currentSessionId,
        }) as AdminSession,
    );
  },

  async create(
    uid: string,
    data: Omit<AdminSession, "id" | "current">,
  ): Promise<string> {
    const ref = await collection(uid).add(data);
    return ref.id;
  },

  async touch(uid: string, sessionId: string): Promise<void> {
    await collection(uid)
      .doc(sessionId)
      .update({ lastActiveAt: new Date().toISOString() });
  },

  async remove(uid: string, sessionId: string): Promise<void> {
    await collection(uid).doc(sessionId).delete();
  },

  async removeAll(uid: string): Promise<void> {
    const snapshot = await collection(uid).get();
    await Promise.all(snapshot.docs.map((doc) => doc.ref.delete()));
  },
};
