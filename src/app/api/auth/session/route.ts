/**
 * Endpoints:
 *  - POST   /api/auth/session — Verifies Google ID token, registers device session, and issues session cookies.
 *  - DELETE /api/auth/session — Logs out the current device and removes its session record.
 */

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminConfig } from "@/config/adminConfig";
import { adminRepo } from "@/handlers/firebase/repo/adminRepo";
import { adminSessionsRepo } from "@/handlers/firebase/repo/adminSessionsRepo";
import {
  clearSessionCookies,
  SESSION_COOKIE_NAME,
  SESSION_EXPIRES_IN_MS,
  SESSION_ID_COOKIE_NAME,
  setSessionCookies,
} from "@/handlers/firebase/services/adminAuthGuard";
import { adminAuth } from "@/handlers/firebase/services/firebaseAdmin";
import { handleApiError } from "@/lib/errors";
import { parseDeviceLabel } from "@/lib/utils";

// admins/{uid} allowlist bootstrap + per-device sessions/{sessionId} ledger
// allowlist — a stray Google sign-in from anyone but the configured owner
// email never gets a session, admin doc or not.
export async function POST(request: Request) {
  try {
    const { idToken } = await request.json();

    const decoded = await adminAuth.verifyIdToken(idToken);
    let admin = await adminRepo.get(decoded.uid);

    if (!admin) {
      const email = decoded.email?.toLowerCase();
      const ownerEmail = adminConfig.ownerEmail?.toLowerCase();
      if (!email || !ownerEmail || email !== ownerEmail) {
        return NextResponse.json({ error: "Not authorized" }, { status: 403 });
      }
      admin = {
        uid: decoded.uid,
        role: "superAdmin",
        email: decoded.email ?? email,
        displayName: decoded.name ?? email,
        createdAt: new Date().toISOString(),
      };
      await adminRepo.create(admin);
    }

    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_EXPIRES_IN_MS,
    });

    const now = new Date().toISOString();
    const sessionId = await adminSessionsRepo.create(admin.uid, {
      deviceLabel: parseDeviceLabel(request.headers.get("user-agent")),
      userAgent: request.headers.get("user-agent") ?? "",
      createdAt: now,
      lastActiveAt: now,
    });

    await setSessionCookies(sessionCookie, sessionId);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

// logs out only the device making this request — deletes its own session
// ledger doc, which supports per-device session revocation (Firebase's
// revokeRefreshTokens alone only supports revoking everything at once).
export async function DELETE() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const sessionId = cookieStore.get(SESSION_ID_COOKIE_NAME)?.value;

  if (sessionCookie && sessionId) {
    try {
      const decoded = await adminAuth.verifySessionCookie(sessionCookie);
      await adminSessionsRepo.remove(decoded.uid, sessionId);
    } catch {
      // cookie already invalid — nothing to clean up server-side
    }
  }

  await clearSessionCookies();

  return NextResponse.json({ ok: true });
}
