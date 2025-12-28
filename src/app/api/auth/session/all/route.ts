/**
 * Endpoint: DELETE /api/auth/session/all
 * Description: Revokes all refresh tokens and logs out the admin across all active sessions and devices.
 */

import { NextResponse } from "next/server";
import { adminSessionsRepo } from "@/handlers/firebase/repo/adminSessionsRepo";
import {
  clearSessionCookies,
  requireAdminSession,
} from "@/handlers/firebase/services/adminAuthGuard";
import { adminAuth } from "@/handlers/firebase/services/firebaseAdmin";
import { handleApiError } from "@/lib/errors";

// "log out everywhere" — revokes all active sessions alongside
// per-session logout: revokes every refresh token and clears the whole
// sessions ledger, not just this device's entry.
export async function DELETE() {
  try {
    const { uid } = await requireAdminSession();

    await Promise.all([
      adminAuth.revokeRefreshTokens(uid),
      adminSessionsRepo.removeAll(uid),
    ]);
    await clearSessionCookies();

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
