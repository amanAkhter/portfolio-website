"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { DeleteConfirmButton } from "@/components/admin/DeleteConfirmButton";
import { FormDialog } from "@/components/admin/FormDialog";
import { ReorderableTable } from "@/components/admin/ReorderableTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Section } from "@/types/section";
import {
  createSection,
  deleteSection,
  reorderSections,
  setSectionEnabled,
  updateSection,
} from "./actions";
import { SectionForm } from "./SectionForm";
import type { SectionFormValues } from "./sectionFormSchema";

type SectionManagerProps = {
  initial: Section[];
};

export function SectionManager({ initial }: SectionManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Section | "new" | null>(null);

  useEffect(() => setItems(initial), [initial]);

  async function handleSubmit(values: SectionFormValues) {
    if (editing === "new") {
      await createSection(values);
    } else if (editing) {
      await updateSection(editing.id, values);
    }
    setEditing(null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-heading text-foreground">Sections</h1>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Add
        </Button>
      </div>

      <div className="mt-6 rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8" />
              <TableHead>Label</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Enabled</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <ReorderableTable
            items={items}
            onReorder={async (ids) => {
              setItems((prev) =>
                ids.map((id) => prev.find((i) => i.id === id) as Section),
              );
              await reorderSections(ids);
            }}
            renderRow={(item, dragHandle) => (
              <SectionRow
                item={item}
                dragHandle={dragHandle}
                onEdit={() => setEditing(item)}
                onDelete={async () => {
                  await deleteSection(item.id);
                  setItems((prev) => prev.filter((i) => i.id !== item.id));
                }}
              />
            )}
          />
        </Table>
      </div>

      <FormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editing === "new" ? "New section" : "Edit section"}
      >
        <SectionForm
          initial={editing !== "new" ? (editing ?? undefined) : undefined}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      </FormDialog>
    </div>
  );
}

function SectionRow({
  item,
  dragHandle,
  onEdit,
  onDelete,
}: {
  item: Section;
  dragHandle: React.ReactNode;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const [enabled, setEnabled] = useState(item.enabled);
  const [, startTransition] = useTransition();

  function handleChange(next: boolean) {
    setEnabled(next);
    startTransition(async () => {
      try {
        await setSectionEnabled(item.id, next);
      } catch {
        setEnabled(!next);
      }
    });
  }

  return (
    <>
      <TableCell>{dragHandle}</TableCell>
      <TableCell>
        <button
          type="button"
          className="text-left hover:text-accent"
          onClick={onEdit}
        >
          {item.label}
        </button>
      </TableCell>
      <TableCell>
        <Badge variant="outline">{item.area}</Badge>
      </TableCell>
      <TableCell>
        <Switch checked={enabled} onCheckedChange={handleChange} />
      </TableCell>
      <TableCell>
        <DeleteConfirmButton itemLabel={item.label} onDelete={onDelete} />
      </TableCell>
    </>
  );
}
