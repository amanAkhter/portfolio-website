"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/admin/Field";
import { StringListTextarea } from "@/components/admin/StringListTextarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ProfessionalAbout } from "@/types/professional";
import { updateProfessionalAbout } from "./actions";

type ProfessionalAboutManagerProps = {
  initial: ProfessionalAbout | null;
};

type GrowthAreaRow = { category: string; items: string[] };

function toRows(growthAreas: Record<string, string[]>): GrowthAreaRow[] {
  return Object.entries(growthAreas).map(([category, items]) => ({
    category,
    items,
  }));
}

function toGrowthAreas(rows: GrowthAreaRow[]): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const row of rows) {
    if (row.category.trim()) result[row.category.trim()] = row.items;
  }
  return result;
}

export function ProfessionalAboutManager({
  initial,
}: ProfessionalAboutManagerProps) {
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [strengths, setStrengths] = useState(initial?.strengths ?? []);
  const [rows, setRows] = useState<GrowthAreaRow[]>(
    toRows(initial?.growthAreas ?? {}),
  );
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await updateProfessionalAbout({
      summary,
      strengths,
      growthAreas: toGrowthAreas(rows),
    });
    setSaving(false);
    toast.success("About saved");
  }

  function updateRow(index: number, next: Partial<GrowthAreaRow>) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...next } : row)),
    );
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">About</h1>
      <div className="mt-6 max-w-xl space-y-6">
        <Field label="Summary" htmlFor="about-summary">
          <Textarea
            id="about-summary"
            rows={6}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </Field>

        <Field label="Strengths" htmlFor="about-strengths" hint="One per line">
          <StringListTextarea value={strengths} onChange={setStrengths} />
        </Field>

        <div className="space-y-3">
          <p className="font-medium text-sm">Currently levelling up</p>
          {rows.map((row, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: rows are freely added/removed/reordered by category name, not a stable id
              key={i}
              className="space-y-2 rounded-md border border-border p-3"
            >
              <Field label="Category" htmlFor={`growth-category-${i}`}>
                <Input
                  id={`growth-category-${i}`}
                  value={row.category}
                  onChange={(e) => updateRow(i, { category: e.target.value })}
                  placeholder="e.g. cloudAndDevOps"
                />
              </Field>
              <Field
                label="Items"
                htmlFor={`growth-items-${i}`}
                hint="One per line"
              >
                <StringListTextarea
                  value={row.items}
                  onChange={(items) => updateRow(i, { items })}
                />
              </Field>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeRow(i)}
              >
                Remove category
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setRows((prev) => [...prev, { category: "", items: [] }])
            }
          >
            Add category
          </Button>
        </div>

        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}
