// plain, side-effect-free config objects — the Firebase SDK itself is only
// ever imported from /handlers/firebase/services

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function normalizePrivateKey(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let key = raw.trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1).trim();
  }
  key = key.replace(/\\+n/g, "\n").replace(/\r\n/g, "\n");
  if (!key.includes("-----BEGIN") && typeof Buffer !== "undefined") {
    try {
      const decoded = Buffer.from(key, "base64").toString("utf8");
      if (decoded.includes("-----BEGIN")) {
        key = decoded.replace(/\\+n/g, "\n").replace(/\r\n/g, "\n").trim();
      }
    } catch {
      // keep normalized key as-is
    }
  }
  const pemMatch = key.match(
    /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]+?)-----END \1-----/,
  );
  if (pemMatch) {
    const label = pemMatch[1];
    const body = pemMatch[2].replace(/\s+/g, "");
    const lines = body.match(/.{1,64}/g)?.join("\n") ?? body;
    key = `-----BEGIN ${label}-----\n${lines}\n-----END ${label}-----\n`;
  }
  return key || undefined;
}

export const firebaseAdminConfig = {
  projectId: process.env.FIREBASE_ADMIN_PROJECT_ID?.trim(),
  clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim(),
  privateKey: normalizePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY),
};
