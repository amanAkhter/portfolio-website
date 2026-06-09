"use client";

import { Plus, Volume2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeleteConfirmButton } from "@/components/admin/DeleteConfirmButton";
import { FormDialog } from "@/components/admin/FormDialog";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderableTable } from "@/components/admin/ReorderableTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { MusicEntry } from "@/types/personal";
import {
  createMusicEntry,
  deleteMusicEntry,
  reorderMusicEntries,
  setMusicEntryPublished,
  updateMusicEntry,
} from "./actions";
import { MusicForm } from "./MusicForm";
import type { MusicFormValues } from "./musicFormSchema";

type MusicManagerProps = {
  initial: MusicEntry[];
};

export function MusicManager({ initial }: MusicManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<MusicEntry | "new" | null>(null);

  useEffect(() => setItems(initial), [initial]);

  async function handleSubmit(values: MusicFormValues) {
    const payload = {
      title: values.title,
      artist: values.artist,
      section: values.section,
      favorite: values.favorite,
      links: {
        spotify: values.spotify,
        youtube: values.youtube,
        appleMusic: values.appleMusic,
      },
      // omit rather than send `undefined` — Firestore rejects that outright
      ...(values.audio ? { audio: values.audio } : {}),
    };

    if (editing === "new") {
      await createMusicEntry(payload);
    } else if (editing) {
      await updateMusicEntry(editing.id, payload);
    }
    setEditing(null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-heading text-foreground">Music</h1>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Add
        </Button>
      </div>

      <div className="mt-6 rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8" />
              <TableHead>Title</TableHead>
              <TableHead>Section</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <ReorderableTable
            items={items}
            onReorder={async (ids) => {
              setItems((prev) =>
                ids.map((id) => prev.find((i) => i.id === id) as MusicEntry),
              );
              await reorderMusicEntries(ids);
            }}
            renderRow={(item, dragHandle) => (
              <>
                <TableCell>{dragHandle}</TableCell>
                <TableCell>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 text-left hover:text-accent"
                    onClick={() => setEditing(item)}
                  >
                    {item.title}
                    {item.audio?.url ? (
                      <Volume2
                        className="size-3.5 shrink-0 text-accent"
                        aria-label="Has uploaded audio"
                      />
                    ) : null}
                  </button>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{item.section}</Badge>
                </TableCell>
                <TableCell>
                  <PublishToggle
                    published={item.published}
                    onToggle={(next) => setMusicEntryPublished(item.id, next)}
                  />
                </TableCell>
                <TableCell>
                  <DeleteConfirmButton
                    itemLabel={item.title}
                    onDelete={async () => {
                      await deleteMusicEntry(item.id);
                      setItems((prev) => prev.filter((i) => i.id !== item.id));
                    }}
                  />
                </TableCell>
              </>
            )}
          />
        </Table>
      </div>

      <FormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editing === "new" ? "New music entry" : "Edit music entry"}
      >
        <MusicForm
          initial={editing !== "new" ? (editing ?? undefined) : undefined}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      </FormDialog>
    </div>
  );
}
