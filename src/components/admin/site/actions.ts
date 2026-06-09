"use server";

import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import { AppError } from "@/lib/errors";

// content changes go through Firestore, not git, so there's nothing for
// Vercel's own git-push deploy hook to react to -- this is the manual
// "publish" step that closes the loop. Fires the
// workflow_dispatch trigger on .github/workflows/rebuild.yml rather than
// rebuilding anything itself.
export async function triggerRebuild(): Promise<void> {
  await requireAdminSession();

  const token = process.env.REBUILD_TRIGGER_TOKEN;
  const repo = process.env.REBUILD_REPO; // "owner/repo"
  if (!token || !repo) {
    throw new AppError(
      "Rebuild trigger isn't configured yet (REBUILD_TRIGGER_TOKEN / REBUILD_REPO).",
      500,
    );
  }

  const res = await fetch(
    `https://api.github.com/repos/${repo}/actions/workflows/rebuild.yml/dispatches`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ref: "main" }),
    },
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new AppError(
      `GitHub rejected the rebuild trigger (${res.status}). ${detail}`,
      502,
    );
  }
}
