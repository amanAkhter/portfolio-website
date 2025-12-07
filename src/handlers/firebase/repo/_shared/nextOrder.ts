import type { Orderable } from "@/types/common";

// new items land at the end of the list by default — admins reorder from there
export function nextOrder(items: Orderable[]): number {
  return items.length > 0 ? Math.max(...items.map((i) => i.order)) + 1 : 0;
}
