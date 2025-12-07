import { COLLECTIONS } from "@/constants";
import { adminDb } from "@/handlers/firebase/services/firebaseAdmin";
import type { ResumeRequest, ResumeRequestStatus } from "@/types/resume";

// resumeRequests/{id} — logged whenever the résumé is private and someone
// asks for it, so a request is trackable/actionable
// from admin rather than fire-and-forget email alone
const collection = () => adminDb.collection(COLLECTIONS.resumeRequests);

export const resumeRequestsRepo = {
  async list(): Promise<ResumeRequest[]> {
    const snapshot = await collection().orderBy("createdAt", "desc").get();
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() }) as ResumeRequest,
    );
  },

  async create(data: Omit<ResumeRequest, "id">): Promise<string> {
    const ref = await collection().add(data);
    return ref.id;
  },

  async updateStatus(id: string, status: ResumeRequestStatus): Promise<void> {
    await collection().doc(id).update({ status });
  },
};
