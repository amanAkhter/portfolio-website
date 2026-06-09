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
import type { FictionalInfluence } from "@/types/personal";
import {
  createFictionalInfluence,
  deleteFictionalInfluence,
  reorderFictionalInfluences,
  setFictionalInfluencePublished,
  updateFictionalInfluence,
} from "./actions";
import { FictionalInfluenceForm } from "./FictionalInfluenceForm";
import type { FictionalInfluenceFormValues } from "./fictionalInfluenceFormSchema";

type FictionalInfluenceManagerProps = {
  initial: FictionalInfluence[];
};

export function FictionalInfluenceManager({
  initial,
}: FictionalInfluenceManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<FictionalInfluence | "new" | null>(
    null,
  );

  useEffect(() => setItems(initial), [initial]);

  async function handleSubmit(values: FictionalInfluenceFormValues) {
    if (editing === "new") {
      await createFictionalInfluence(values);
    } else if (editing) {
      await updateFictionalInfluence(editing.id, values);
    }
    setEditing(null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-heading text-foreground">Fictional influences</h1>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Add
        </Button>
      </div>

      <div className="mt-6 rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8" />
              <TableHead>Name</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <ReorderableTable
            items={items}
            onReorder={async (ids) => {
              setItems((prev) =>
                ids.map(
                  (id) => prev.find((i) => i.id === id) as FictionalInfluence,
                ),
              );
              await reorderFictionalInfluences(ids);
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
                    {item.name}
                  </button>
                </TableCell>
                <TableCell>
                  <PublishToggle
                    published={item.published}
                    onToggle={(next) =>
                      setFictionalInfluencePublished(item.id, next)
                    }
                  />
                </TableCell>
                <TableCell>
                  <DeleteConfirmButton
                    itemLabel={item.name}
                    onDelete={async () => {
                      await deleteFictionalInfluence(item.id);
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
        title={editing === "new" ? "New influence" : "Edit influence"}
      >
        <FictionalInfluenceForm
          initial={editing !== "new" ? (editing ?? undefined) : undefined}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      </FormDialog>
    </div>
  );
}
