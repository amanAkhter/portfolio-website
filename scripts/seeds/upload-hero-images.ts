/**
 * Uploads the two hero portraits to Cloudflare R2 and writes their R2 keys
 * into siteConfig/hero in Firestore.
 *
 * This is the ONLY seed script that touches R2 — seed.ts handles everything
 * else and is Firestore-only.
 *
 * Usage:
 *   pnpm tsx seed/upload-hero-images.ts \
 *     --professional /path/to/professional.jpg \
 *     --personal /path/to/personal.jpg
 *
 * Required environment variables:
 *   R2_ACCOUNT_ID
 *   R2_ACCESS_KEY_ID
 *   R2_SECRET_ACCESS_KEY
 *   R2_BUCKET_NAME
 *   R2_PUBLIC_URL               e.g. https://media.amanakhter.dev
 *   FIREBASE_ADMIN_PROJECT_ID / FIREBASE_ADMIN_CLIENT_EMAIL / FIREBASE_ADMIN_PRIVATE_KEY
 *     (same as seed.ts)
 */

import { readFileSync } from "node:fs";
import { extname } from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

interface Args {
  professional: string;
  personal: string;
}

function parseArgs(): Args {
  const args = process.argv.slice(2);
  const get = (flag: string) => {
    const index = args.indexOf(flag);
    if (index === -1 || !args[index + 1]) {
      throw new Error(`Missing required argument ${flag}`);
    }
    return args[index + 1];
  };
  return {
    professional: get("--professional"),
    personal: get("--personal"),
  };
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var ${name}`);
  return value;
}

function contentTypeFor(path: string): string {
  const ext = extname(path).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  throw new Error(`Unsupported image extension: ${ext}`);
}

async function uploadOne(
  s3: S3Client,
  bucket: string,
  localPath: string,
  r2Key: string,
): Promise<void> {
  const body = readFileSync(localPath);
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: r2Key,
      Body: body,
      ContentType: contentTypeFor(localPath),
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  console.log(`  ✓ uploaded ${localPath} → ${r2Key}`);
}

async function main() {
  const { professional, personal } = parseArgs();

  const accountId = requireEnv("R2_ACCOUNT_ID");
  const accessKeyId = requireEnv("R2_ACCESS_KEY_ID");
  const secretAccessKey = requireEnv("R2_SECRET_ACCESS_KEY");
  const bucket = requireEnv("R2_BUCKET_NAME");
  const publicBaseUrl = requireEnv("R2_PUBLIC_URL");

  const s3 = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });

  const professionalKey = `hero/professional${extname(professional)}`;
  const personalKey = `hero/personal${extname(personal)}`;

  console.log("Uploading hero portraits to R2…");
  await uploadOne(s3, bucket, professional, professionalKey);
  await uploadOne(s3, bucket, personal, personalKey);

  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId: requireEnv("FIREBASE_ADMIN_PROJECT_ID"),
        clientEmail: requireEnv("FIREBASE_ADMIN_CLIENT_EMAIL"),
        privateKey: requireEnv("FIREBASE_ADMIN_PRIVATE_KEY").replace(
          /\\n/g,
          "\n",
        ),
      }),
    });
  }
  const db = getFirestore();

  // siteConfig/hero holds flat URL/alt strings, not R2-key objects — see
  // src/types/site.ts SiteConfigHero
  await db
    .collection("siteConfig")
    .doc("hero")
    .set(
      {
        professionalPortrait: `${publicBaseUrl}/${professionalKey}`,
        personalPortrait: `${publicBaseUrl}/${personalKey}`,
        professionalAlt: "Aman Akhter, professional portrait",
        personalAlt:
          "Aman Akhter, stylized cybernetic portrait for the personal journey",
      },
      { merge: true },
    );

  console.log("\nDone. siteConfig/hero updated with both portrait references.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
