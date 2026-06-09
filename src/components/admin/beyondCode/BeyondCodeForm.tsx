"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { BeyondCodeEntry } from "@/types/personal";
import {
  type BeyondCodeFormValues,
  beyondCodeFormSchema,
} from "./beyondCodeFormSchema";

type BeyondCodeFormProps = {
  initial?: BeyondCodeEntry;
  onSubmit: (values: BeyondCodeFormValues) => Promise<void>;
  onCancel: () => void;
};

export function BeyondCodeForm({
  initial,
  onSubmit,
  onCancel,
}: BeyondCodeFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BeyondCodeFormValues>({
    resolver: zodResolver(beyondCodeFormSchema),
    defaultValues: {
      topic: initial?.topic ?? "",
      body: initial?.body ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Topic" htmlFor="topic" error={errors.topic?.message}>
        <Input id="topic" {...register("topic")} />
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
