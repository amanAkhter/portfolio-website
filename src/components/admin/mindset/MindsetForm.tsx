"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { MindsetEntry } from "@/types/personal";
import { type MindsetFormValues, mindsetFormSchema } from "./mindsetFormSchema";

type MindsetFormProps = {
  initial?: MindsetEntry;
  onSubmit: (values: MindsetFormValues) => Promise<void>;
  onCancel: () => void;
};

export function MindsetForm({ initial, onSubmit, onCancel }: MindsetFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MindsetFormValues>({
    resolver: zodResolver(mindsetFormSchema),
    defaultValues: {
      label: initial?.label ?? "",
      body: initial?.body ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Label" htmlFor="label" error={errors.label?.message}>
        <Input id="label" {...register("label")} />
      </Field>
      <Field label="Body" htmlFor="body">
        <Textarea id="body" rows={4} {...register("body")} />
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
