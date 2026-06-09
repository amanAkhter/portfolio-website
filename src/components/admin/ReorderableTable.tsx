"use client";

import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useEffect, useState } from "react";
import { TableBody, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { Orderable } from "@/types/common";

type ReorderableTableProps<T extends Orderable & { id: string }> = {
  items: T[];
  onReorder: (orderedIds: string[]) => Promise<void>;
  renderRow: (item: T, dragHandle: React.ReactNode) => React.ReactNode;
};

// drag-to-reorder table body (dnd-kit) — reorders locally right away, then
// persists the new `order` values in the background; reverts on failure
export function ReorderableTable<T extends Orderable & { id: string }>({
  items,
  onReorder,
  renderRow,
}: ReorderableTableProps<T>) {
  const [ordered, setOrdered] = useState(items);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
    null,
  );
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  // dnd-kit's a11y live-region/instructions render inline by default, which
  // lands a <div> inside <table> here (invalid nesting) — portal it to body
  useEffect(() => setPortalContainer(document.body), []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only resync when the upstream id set actually changes (create/delete), not on every parent render
  useEffect(() => {
    setOrdered(items);
  }, [items.map((i) => i.id).join(",")]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = ordered.findIndex((i) => i.id === active.id);
    const newIndex = ordered.findIndex((i) => i.id === over.id);
    const next = [...ordered];
    const [moved] = next.splice(oldIndex, 1);
    next.splice(newIndex, 0, moved);

    setOrdered(next);
    onReorder(next.map((i) => i.id)).catch(() => setOrdered(ordered));
  }

  return (
    <DndContext
      sensors={sensors}
      onDragEnd={handleDragEnd}
      accessibility={{ container: portalContainer ?? undefined }}
    >
      <SortableContext
        items={ordered.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <TableBody>
          {ordered.map((item) => (
            <SortableRow key={item.id} id={item.id}>
              {(dragHandle) => renderRow(item, dragHandle)}
            </SortableRow>
          ))}
        </TableBody>
      </SortableContext>
    </DndContext>
  );
}

function SortableRow({
  id,
  children,
}: {
  id: string;
  children: (dragHandle: React.ReactNode) => React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const dragHandle = (
    <button
      type="button"
      className="cursor-grab touch-none rounded-md p-1 text-muted-foreground transition-colors hover:bg-surface-2 hover:text-accent active:cursor-grabbing"
      aria-label="Drag to reorder"
      {...attributes}
      {...listeners}
    >
      <GripVertical className="size-4" />
    </button>
  );

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      className={cn(isDragging && "relative z-10 bg-surface-2")}
    >
      {children(dragHandle)}
    </TableRow>
  );
}
