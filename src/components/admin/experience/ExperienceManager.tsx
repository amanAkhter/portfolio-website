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
import type { Experience } from "@/types/professional";
import {
  createExperience,
  deleteExperience,
  reorderExperience,
  setExperiencePublished,
  updateExperience,
} from "./actions";
import { ExperienceForm } from "./ExperienceForm";

type ExperienceManagerProps = {
  initial: Experience[];
};

export function ExperienceManager({ initial }: ExperienceManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Experience | "new" | null>(null);

  useEffect(() => setItems(initial), [initial]);

  async function handleSubmit(values: {
    company: string;
    role: string;
    summary: string;
    periodStart: string;
    periodEnd: string;
    responsibilities: string[];
    stack: string[];
  }) {
    const payload = {
      company: values.company,
      role: values.role,
      summary: values.summary,
      period: {
        start: values.periodStart || null,
        end: values.periodEnd || null,
      },
      responsibilities: values.responsibilities,
      stack: values.stack,
    };

    if (editing === "new") {
      await createExperience(payload);
    } else if (editing) {
      await updateExperience(editing.id, payload);
    }
    setEditing(null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-heading text-foreground">Experience</h1>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Add
        </Button>
      </div>

      <div className="mt-6 rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8" />
              <TableHead>Role</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <ReorderableTable
            items={items}
            onReorder={async (ids) => {
              setItems((prev) =>
                ids.map((id) => prev.find((i) => i.id === id) as Experience),
              );
              await reorderExperience(ids);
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
                    {item.role}
                  </button>
                </TableCell>
                <TableCell>{item.company}</TableCell>
                <TableCell>
                  <PublishToggle
                    published={item.published}
                    onToggle={(next) => setExperiencePublished(item.id, next)}
                  />
                </TableCell>
                <TableCell>
                  <DeleteConfirmButton
                    itemLabel={item.role}
                    onDelete={async () => {
                      await deleteExperience(item.id);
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
          editing === "new" ? "New experience entry" : "Edit experience entry"
        }
      >
        <ExperienceForm
          initial={editing !== "new" ? (editing ?? undefined) : undefined}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      </FormDialog>
    </div>
  );
}
