import "server-only";
import { cookies } from "next/headers";
import { adminRepo } from "@/handlers/firebase/repo/adminRepo";
import { adminSessionsRepo } from "@/handlers/firebase/repo/adminSessionsRepo";
import { UnauthorizedError } from "@/lib/errors";
import { adminAuth } from "./firebaseAdmin";

export const SESSION_COOKIE_NAME = "session";
export const SESSION_ID_COOKIE_NAME = "sessionId";
export const SESSION_EXPIRES_IN_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

type AdminSessionContext = {
  uid: string;
  email: string;
  sessionId: string;
};

// verifies both the Firebase session cookie and the matching, still-existing
// sessions/{sessionId} ledger doc — deleting that doc from the
// admin Sessions screen must revoke access even if the Firebase cookie
// itself hasn't expired yet, so checkRevoked stays on.
export async function getAdminSession(): Promise<AdminSessionContext | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const sessionId = cookieStore.get(SESSION_ID_COOKIE_NAME)?.value;
  if (!sessionCookie || !sessionId) return null;

  let decoded: { uid: string; email?: string };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return null;
  }

  const [admin, session] = await Promise.all([
    adminRepo.get(decoded.uid),
    adminSessionsRepo.get(decoded.uid, sessionId),
  ]);
  if (!admin || admin.role !== "superAdmin" || !session) return null;

  const lastActiveMs = Date.parse(session.lastActiveAt ?? "");
  if (
    Number.isNaN(lastActiveMs) ||
    Date.now() - lastActiveMs > 15 * 60 * 1000
  ) {
    adminSessionsRepo.touch(decoded.uid, sessionId).catch(() => {});
  }

  return { uid: decoded.uid, email: admin.email, sessionId };
}

export async function requireAdminSession(): Promise<AdminSessionContext> {
  const session = await getAdminSession();
  if (!session) throw new UnauthorizedError("Admin session required");
  return session;
}

export async function setSessionCookies(
  sessionCookie: string,
  sessionId: string,
) {
  const cookieStore = await cookies();
  const secure = process.env.NODE_ENV === "production";
  cookieStore.set(SESSION_COOKIE_NAME, sessionCookie, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    maxAge: SESSION_EXPIRES_IN_MS / 1000,
    path: "/",
  });
  cookieStore.set(SESSION_ID_COOKIE_NAME, sessionId, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    maxAge: SESSION_EXPIRES_IN_MS / 1000,
    path: "/",
  });
}

export async function clearSessionCookies() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(SESSION_ID_COOKIE_NAME);
}
