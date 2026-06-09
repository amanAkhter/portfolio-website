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
import type { Education } from "@/types/professional";
import {
  createEducation,
  deleteEducation,
  reorderEducation,
  setEducationPublished,
  updateEducation,
} from "./actions";
import { EducationForm } from "./EducationForm";
import type { EducationFormValues } from "./educationFormSchema";

type EducationManagerProps = {
  initial: Education[];
};

export function EducationManager({ initial }: EducationManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Education | "new" | null>(null);

  useEffect(() => setItems(initial), [initial]);

  async function handleSubmit(values: EducationFormValues) {
    const payload = {
      institution: values.institution,
      degree: values.degree,
      field: values.field,
      period: { start: values.periodStart, end: values.periodEnd || null },
      details: values.details,
    };

    if (editing === "new") {
      await createEducation(payload);
    } else if (editing) {
      await updateEducation(editing.id, payload);
    }
    setEditing(null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-heading text-foreground">Education</h1>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Add
        </Button>
      </div>

      <div className="mt-6 rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8" />
              <TableHead>Institution</TableHead>
              <TableHead>Degree</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <ReorderableTable
            items={items}
            onReorder={async (ids) => {
              setItems((prev) =>
                ids.map((id) => prev.find((i) => i.id === id) as Education),
              );
              await reorderEducation(ids);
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
                    {item.institution}
                  </button>
                </TableCell>
                <TableCell>{item.degree}</TableCell>
                <TableCell>
                  <PublishToggle
                    published={item.published}
                    onToggle={(next) => setEducationPublished(item.id, next)}
                  />
                </TableCell>
                <TableCell>
                  <DeleteConfirmButton
                    itemLabel={item.institution}
                    onDelete={async () => {
                      await deleteEducation(item.id);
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
        title={
          editing === "new" ? "New education entry" : "Edit education entry"
        }
      >
        <EducationForm
          initial={editing !== "new" ? (editing ?? undefined) : undefined}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      </FormDialog>
    </div>
  );
}
