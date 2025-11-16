"use client";

import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "./firebaseClient";

// admins/{uid} allowlist check + session ledger doc creation
// happen server-side in /api/auth/session — this only drives the Firebase-
// level flow and surfaces a rejection if the server declines the session.
export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(auth, provider);
  const idToken = await credential.user.getIdToken();
  try {
    await exchangeSessionCookie(idToken);
  } catch (error) {
    await signOut(auth);
    throw error;
  }
  return credential.user;
}

export async function exchangeSessionCookie(idToken: string) {
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error ?? "Failed to establish session");
  }
}

// logs out this browser/device only — deletes its own sessions/{sessionId}
// ledger doc server-side, leaving other devices signed in
export async function signOutCurrentDevice() {
  await fetch("/api/auth/session", { method: "DELETE" });
  await signOut(auth);
}

// revokes every refresh token and clears the whole sessions ledger
export async function signOutEverywhere() {
  await fetch("/api/auth/session/all", { method: "DELETE" });
  await signOut(auth);
}
