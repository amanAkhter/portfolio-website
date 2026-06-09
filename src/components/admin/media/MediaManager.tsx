"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Media } from "@/types/media";
import { deleteMedia } from "./actions";
import { updateMediaAlt } from "./updateMediaAlt";

type MediaManagerProps = {
  initial: Media[];
};

// no cross-collection usage index yet — deleting removes the file from R2
// and the media/{id} doc regardless of whether another doc still points at
// its URL, so double-check before deleting something you might be using
export function MediaManager({ initial }: MediaManagerProps) {
  const [items, setItems] = useState(initial);

  async function handleDelete(item: Media) {
    await deleteMedia(item.id, item.r2Key);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">Media</h1>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        Everything uploaded through the admin panel. Deleting removes the file
        from storage — nothing tracks which content docs still reference a URL,
        so confirm it's unused first.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {items.map((item) => (
          <MediaCard
            key={item.id}
            item={item}
            onDelete={() => handleDelete(item)}
          />
        ))}
      </div>
    </div>
  );
}

function MediaCard({
  item,
  onDelete,
}: {
  item: Media;
  onDelete: () => Promise<void>;
}) {
  const [alt, setAlt] = useState(item.alt);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function handleAltBlur() {
    if (alt !== item.alt) updateMediaAlt(item.id, alt);
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    await onDelete();
    setDeleting(false);
    setOpen(false);
  }

  return (
    <div className="rounded-lg border border-border p-2">
      {/* biome-ignore lint/performance/noImgElement: admin-only preview of an arbitrary R2 URL */}
      <img
        src={item.url}
        alt={item.alt}
        className="aspect-square w-full rounded-md object-cover"
      />
      <Input
        value={alt}
        onChange={(e) => setAlt(e.target.value)}
        onBlur={handleAltBlur}
        placeholder="Alt text"
        className="mt-2"
      />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-muted-foreground text-xs">
          {(item.size / 1024).toFixed(0)} KB
        </span>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Delete">
              <Trash2 className="size-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this file?</AlertDialogTitle>
              <AlertDialogDescription>
                Removes it from storage permanently. Make sure nothing still
                references it.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
