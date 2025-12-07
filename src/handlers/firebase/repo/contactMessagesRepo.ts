import { COLLECTIONS } from "@/constants";
import { adminDb } from "@/handlers/firebase/services/firebaseAdmin";

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  status: "new" | "emailed" | "email_failed";
};

const collection = () => adminDb.collection(COLLECTIONS.contactMessages);

export const contactMessagesRepo = {
  async create(data: Omit<ContactMessage, "id">): Promise<ContactMessage> {
    const ref = await collection().add(data);
    return { id: ref.id, ...data };
  },

  async updateStatus(
    id: string,
    status: ContactMessage["status"],
  ): Promise<void> {
    await collection().doc(id).update({ status });
  },
};
