import type { Metadata } from "next";
import { SessionManager } from "@/components/admin/sessions/SessionManager";
import { adminSessionsRepo } from "@/handlers/firebase/repo/adminSessionsRepo";
import { getAdminSession } from "@/handlers/firebase/services/adminAuthGuard";

export const metadata: Metadata = {
  title: "Sessions — Admin",
};

export default async function AdminSessionsPage() {
  const session = await getAdminSession();
  const items = session
    ? await adminSessionsRepo.list(session.uid, session.sessionId)
    : [];
  return <SessionManager initial={items} />;
}
