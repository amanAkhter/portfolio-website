"use client";

import { useState, useTransition } from "react";
import { Switch } from "@/components/ui/switch";

type PublishToggleProps = {
  published: boolean;
  onToggle: (next: boolean) => Promise<void>;
};

// optimistic switch — flips immediately, reverts if the server action fails
export function PublishToggle({ published, onToggle }: PublishToggleProps) {
  const [checked, setChecked] = useState(published);
  const [, startTransition] = useTransition();

  function handleChange(next: boolean) {
    setChecked(next);
    startTransition(async () => {
      try {
        await onToggle(next);
      } catch {
        setChecked(!next);
      }
    });
  }

  return (
    <Switch
      checked={checked}
      onCheckedChange={handleChange}
      aria-label={checked ? "Published" : "Unpublished"}
    />
  );
}
