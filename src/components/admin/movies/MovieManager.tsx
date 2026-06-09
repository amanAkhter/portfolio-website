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
import type { Movie } from "@/types/personal";
import {
  createMovie,
  deleteMovie,
  reorderMovies,
  setMoviePublished,
  updateMovie,
} from "./actions";
import { MovieForm } from "./MovieForm";
import type { MovieFormValues } from "./movieFormSchema";

type MovieManagerProps = {
  initial: Movie[];
};

export function MovieManager({ initial }: MovieManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Movie | "new" | null>(null);

  useEffect(() => setItems(initial), [initial]);

  async function handleSubmit(values: MovieFormValues) {
    if (editing === "new") {
      await createMovie(values);
    } else if (editing) {
      await updateMovie(editing.id, values);
    }
    setEditing(null);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-heading text-foreground">Movies</h1>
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
              <TableHead>Published</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <ReorderableTable
            items={items}
            onReorder={async (ids) => {
              setItems((prev) =>
                ids.map((id) => prev.find((i) => i.id === id) as Movie),
              );
              await reorderMovies(ids);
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
                    {item.title}
                  </button>
                </TableCell>
                <TableCell>
                  <PublishToggle
                    published={item.published}
                    onToggle={(next) => setMoviePublished(item.id, next)}
                  />
                </TableCell>
                <TableCell>
                  <DeleteConfirmButton
                    itemLabel={item.title}
                    onDelete={async () => {
                      await deleteMovie(item.id);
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
        title={editing === "new" ? "New movie" : "Edit movie"}
      >
        <MovieForm
          initial={editing !== "new" ? (editing ?? undefined) : undefined}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      </FormDialog>
    </div>
  );
}
