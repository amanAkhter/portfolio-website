"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Section } from "@/types/section";
import { type SectionFormValues, sectionFormSchema } from "./sectionFormSchema";

type SectionFormProps = {
  initial?: Section;
  onSubmit: (values: SectionFormValues) => Promise<void>;
  onCancel: () => void;
};

export function SectionForm({ initial, onSubmit, onCancel }: SectionFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SectionFormValues>({
    resolver: zodResolver(sectionFormSchema),
    defaultValues: {
      key: initial?.key ?? "",
      area: initial?.area ?? "professional",
      label: initial?.label ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Key" htmlFor="key" error={errors.key?.message}>
        <Input id="key" placeholder="education" {...register("key")} />
      </Field>
      <Field label="Label" htmlFor="label" error={errors.label?.message}>
        <Input id="label" {...register("label")} />
      </Field>
      <Field label="Area" htmlFor="area">
        <Controller
          control={control}
          name="area"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="area" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
      </Field>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </DialogFooter>
    </form>
  );
}
