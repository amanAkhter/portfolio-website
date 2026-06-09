"use client";

import { Plus } from "lucide-react";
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
import type { Project } from "@/types/professional";
import {
  createProject,
  deleteProject,
  reorderProjects,
  setProjectPublished,
  updateProject,
} from "./actions";
import { ProjectForm } from "./ProjectForm";
import type { ProjectFormValues } from "./projectFormSchema";

type ProjectManagerProps = {
  initial: Project[];
};

export function ProjectManager({ initial }: ProjectManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Project | "new" | null>(null);

  useEffect(() => setItems(initial), [initial]);

  async function handleSubmit(values: ProjectFormValues) {
    const payload = {
      name: values.name,
      description: values.description,
      categories: values.categories,
      engineeringScope: values.engineeringScope,
      stack: values.stack,
      links: { repo: values.repo, live: values.live },
      media: values.media,
      featured: values.featured,
    };

    if (editing === "new") {
      await createProject(payload);
    } else if (editing) {
      await updateProject(editing.id, payload);
    }
    setEditing(null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-heading text-foreground">Projects</h1>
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
              <TableHead>Featured</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <ReorderableTable
            items={items}
            onReorder={async (ids) => {
              setItems((prev) =>
                ids.map((id) => prev.find((i) => i.id === id) as Project),
              );
              await reorderProjects(ids);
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
                  {item.featured ? <Badge>Featured</Badge> : null}
                </TableCell>
                <TableCell>
                  <PublishToggle
                    published={item.published}
                    onToggle={(next) => setProjectPublished(item.id, next)}
                  />
                </TableCell>
                <TableCell>
                  <DeleteConfirmButton
                    itemLabel={item.name}
                    onDelete={async () => {
                      await deleteProject(item.id);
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
        title={editing === "new" ? "New project" : "Edit project"}
      >
        <ProjectForm
          initial={editing !== "new" ? (editing ?? undefined) : undefined}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      </FormDialog>
    </div>
  );
}
