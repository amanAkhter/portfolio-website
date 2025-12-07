/**
 * One-time content seed for Firestore.
 *
 * Reads data/professional.json and data/personal.json and writes
 * them into the Firestore collections. Safe to re-run — it
 * upserts by deterministic slug/id rather than blindly appending, so running
 * it twice does not duplicate documents.
 *
 * Usage:
 *   pnpm tsx seed/seed.ts
 *
 * Required environment variables (service account, not the client config):
 *   FIREBASE_ADMIN_PROJECT_ID
 *   FIREBASE_ADMIN_CLIENT_EMAIL
 *   FIREBASE_ADMIN_PRIVATE_KEY  (with literal \n escaped, as usual)
 *
 * This script only ever writes to Firestore. It does not touch R2 — run
 * upload-hero-images.ts separately for the two hero portraits.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { type Firestore, getFirestore } from "firebase-admin/firestore";

type Json = Record<string, any>;

function loadJson(relativePath: string): Json {
  const fullPath = join(__dirname, relativePath);
  return JSON.parse(readFileSync(fullPath, "utf-8"));
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function initFirestore(): Firestore {
  if (!getApps().length) {
    const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
      /\\n/g,
      "\n",
    );

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error(
        "Missing FIREBASE_ADMIN_PROJECT_ID / FIREBASE_ADMIN_CLIENT_EMAIL / FIREBASE_ADMIN_PRIVATE_KEY env vars.",
      );
    }

    initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
  }
  return getFirestore();
}

async function upsert(
  db: Firestore,
  collection: string,
  id: string,
  data: Json,
) {
  await db.collection(collection).doc(id).set(data, { merge: true });
  console.log(`  ✓ ${collection}/${id}`);
}

async function seedProfessional(db: Firestore, professional: Json) {
  console.log("Seeding professional content…");

  const profile = professional.profile;
  await upsert(db, "professional_profile", "main", {
    name: profile.name,
    headline: profile.headline,
    positioning: profile.alternatePositioning,
    shortIntro: profile.shortIntro,
    primarySpecialization: profile.primarySpecialization,
    ecosystem: profile.primaryEcosystem,
  });

  // narrative form — the source doc's strengths/growthAreas
  // lists stay in the JSON for reference but don't get flattened into a
  // bullet dump here; the summary paragraph is the only thing About shows
  await upsert(db, "professional_about", "main", {
    body: `<p>${professional.about.summary}</p>`,
  });

  professional.experience.forEach((entry: Json, index: number) => {
    const id = slugify(entry.company);
    const { period, ...rest } = entry;
    upsert(db, "experience", id, {
      ...rest,
      stack: entry.stack ?? [],
      period: { start: period?.start ?? null, end: period?.end ?? null },
      order: index,
      published: true,
    });
  });

  professional.projects.forEach((project: Json, index: number) => {
    const id = slugify(project.name);
    upsert(db, "projects", id, {
      ...project,
      links: project.links ?? { repo: "", live: "" },
      media: project.media ?? [],
      order: index,
      published: true,
      featured: index < 3,
    });
  });

  const skillTiers: Array<["primary" | "secondary" | "emerging", string[]]> = [
    ["primary", professional.skills.primary],
    ["secondary", professional.skills.secondary],
    ["emerging", professional.skills.emerging],
  ];
  let skillOrder = 0;
  for (const [tier, names] of skillTiers) {
    for (const name of names) {
      const id = slugify(`${tier}-${name}`);
      await upsert(db, "skills", id, {
        name,
        tier,
        order: skillOrder++,
        published: true,
      });
    }
  }

  // Education: intentionally empty until formal entries are added.
  // real entries exist; the collection and admin CRUD screen already exist
  // Keeps the section config aligned with current data.
  await upsert(db, "sections", "education", {
    key: "education",
    area: "professional",
    label: "Education",
    enabled: false,
    order: 4,
  });

  await upsert(db, "contact_settings", "main", {
    email: professional.contact.email,
    github: professional.contact.githubUrl,
    linkedin: professional.contact.linkedinUrl,
    portfolioUrl: professional.contact.portfolioUrl,
    resendToAddress: professional.contact.resendToAddress ?? "",
    needsReview: professional.contact.needsReview,
  });
}

async function seedPersonal(db: Firestore, personal: Json) {
  console.log("Seeding personal content…");

  // headline/intro aren't in the source doc yet — merge:true leaves whatever's
  // already there alone rather than blanking it out
  await upsert(db, "personal_profile", "main", {
    oneLiners: personal.profile.oneLiners,
  });

  personal.mindset.forEach((entry: Json, index: number) => {
    upsert(db, "mindset", slugify(entry.label), {
      ...entry,
      order: index,
      published: true,
    });
  });

  personal.funFacts.forEach((entry: Json, index: number) => {
    upsert(db, "fun_facts", slugify(entry.category), {
      ...entry,
      order: index,
      published: true,
    });
  });

  personal.fictionalInfluences.forEach((entry: Json, index: number) => {
    upsert(db, "fictional_influences", slugify(entry.name), {
      ...entry,
      order: index,
      published: true,
    });
  });

  personal.beyondCode.forEach((entry: Json, index: number) => {
    upsert(db, "beyond_code", slugify(entry.topic), {
      ...entry,
      order: index,
      published: true,
    });
  });

  personal.music.forEach((entry: Json, index: number) => {
    const id = slugify(`${entry.section}-${entry.title}`);
    upsert(db, "music", id, {
      ...entry,
      links: {
        spotify: entry.links?.spotify ?? "",
        youtube: entry.links?.youtube ?? "",
        appleMusic: entry.links?.appleMusic ?? "",
      },
      order: index,
      published: true,
    });
  });

  // Books and Movies: intentionally empty until entries are added.
  await upsert(db, "sections", "books", {
    key: "books",
    area: "personal",
    label: "Books",
    enabled: false,
    order: 4,
  });
  await upsert(db, "sections", "movies", {
    key: "movies",
    area: "personal",
    label: "Movies",
    enabled: false,
    order: 6,
  });
  await upsert(db, "sections", "music", {
    key: "music",
    area: "personal",
    label: "Music",
    enabled: true,
    order: 5,
  });
}

async function main() {
  const db = initFirestore();
  const professional = loadJson("../../data/professional.json");
  const personal = loadJson("../../data/personal.json");

  await seedProfessional(db, professional);
  await seedPersonal(db, personal);

  console.log(
    "\nDone. Review sections/education, sections/books, sections/movies,",
  );
  console.log(
    "and contact_settings/main (needsReview) in the admin panel before launch.",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
