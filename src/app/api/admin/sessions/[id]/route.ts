/**
 * Endpoint: DELETE /api/admin/sessions/[id]
 * Description: Terminates a specific active admin session by session ID.
 */

import { NextResponse } from "next/server";
import { adminSessionsRepo } from "@/handlers/firebase/repo/adminSessionsRepo";
import {
  clearSessionCookies,
  requireAdminSession,
} from "@/handlers/firebase/services/adminAuthGuard";
import { handleApiError } from "@/lib/errors";

// per-device logout from the admin Sessions screen — may or may not be the
// device making this request; if it is, clear this browser's cookies too
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { uid, sessionId } = await requireAdminSession();
    const { id } = await params;

    await adminSessionsRepo.remove(uid, id);
    if (id === sessionId) {
      await clearSessionCookies();
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
