"use client";

import { useState } from "react";
import { toast } from "sonner";
import { StringListTextarea } from "@/components/admin/StringListTextarea";
import { Button } from "@/components/ui/button";
import type { SiteConfigOneLiners } from "@/types/site";
import { updateSiteOneLiners } from "./actions";

type SiteOneLinersManagerProps = {
  initial: SiteConfigOneLiners | null;
};

export function SiteOneLinersManager({ initial }: SiteOneLinersManagerProps) {
  const [items, setItems] = useState(initial?.items ?? []);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await updateSiteOneLiners(items);
    setSaving(false);
    toast.success("One-liners saved");
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">One-liners</h1>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        Rotating ambient micro-copy — loading states, section transitions, empty
        states.
      </p>
      <div className="mt-6 max-w-xl space-y-4">
        <StringListTextarea value={items} onChange={setItems} />
        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}
