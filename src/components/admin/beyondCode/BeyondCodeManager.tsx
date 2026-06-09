"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeleteConfirmButton } from "@/components/admin/DeleteConfirmButton";
import { FormDialog } from "@/components/admin/FormDialog";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderableTable } from "@/components/admin/ReorderableTable";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BeyondCodeEntry } from "@/types/personal";
import {
  createBeyondCodeEntry,
  deleteBeyondCodeEntry,
  reorderBeyondCodeEntries,
  setBeyondCodeEntryPublished,
  updateBeyondCodeEntry,
} from "./actions";
import { BeyondCodeForm } from "./BeyondCodeForm";
import type { BeyondCodeFormValues } from "./beyondCodeFormSchema";

type BeyondCodeManagerProps = {
  initial: BeyondCodeEntry[];
};

export function BeyondCodeManager({ initial }: BeyondCodeManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<BeyondCodeEntry | "new" | null>(null);

  useEffect(() => setItems(initial), [initial]);

  async function handleSubmit(values: BeyondCodeFormValues) {
    if (editing === "new") {
      await createBeyondCodeEntry(values);
    } else if (editing) {
      await updateBeyondCodeEntry(editing.id, values);
    }
    setEditing(null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-heading text-foreground">Beyond the code</h1>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Add
        </Button>
      </div>

      <div className="mt-6 rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8" />
              <TableHead>Topic</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <ReorderableTable
            items={items}
            onReorder={async (ids) => {
              setItems((prev) =>
                ids.map(
                  (id) => prev.find((i) => i.id === id) as BeyondCodeEntry,
                ),
              );
              await reorderBeyondCodeEntries(ids);
            }}
            renderRow={(item, dragHandle) => (
              <>
                <TableCell>{dragHandle}</TableCell>
                <TableCell>
                  <button
                    type="button"
                    className="text-left hover:text-accent"
                    onClick={() => setEditing(item)}
                  >
                    {item.topic}
                  </button>
                </TableCell>
                <TableCell>
                  <PublishToggle
                    published={item.published}
                    onToggle={(next) =>
                      setBeyondCodeEntryPublished(item.id, next)
                    }
                  />
                </TableCell>
                <TableCell>
                  <DeleteConfirmButton
                    itemLabel={item.topic}
                    onDelete={async () => {
                      await deleteBeyondCodeEntry(item.id);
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
        title={editing === "new" ? "New entry" : "Edit entry"}
      >
        <BeyondCodeForm
          initial={editing !== "new" ? (editing ?? undefined) : undefined}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      </FormDialog>
    </div>
  );
}
