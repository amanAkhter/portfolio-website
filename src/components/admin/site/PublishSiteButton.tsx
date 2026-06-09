"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { triggerRebuild } from "./actions";

// deliberately manual -- a button the admin presses after a batch of edits,
// not something fired automatically per field save
export function PublishSiteButton() {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      await triggerRebuild();
      toast.success(
        "Rebuild triggered — the live site updates in a few minutes.",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Couldn't trigger a rebuild.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="w-full"
      disabled={pending}
      onClick={handleClick}
    >
      {pending ? "Publishing…" : "Publish site"}
    </Button>
  );
}
