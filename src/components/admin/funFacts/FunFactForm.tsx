"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { FunFact } from "@/types/personal";
import { type FunFactFormValues, funFactFormSchema } from "./funFactFormSchema";

type FunFactFormProps = {
  initial?: FunFact;
  onSubmit: (values: FunFactFormValues) => Promise<void>;
  onCancel: () => void;
};

export function FunFactForm({ initial, onSubmit, onCancel }: FunFactFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FunFactFormValues>({
    resolver: zodResolver(funFactFormSchema),
    defaultValues: {
      category: initial?.category ?? "",
      value: initial?.value ?? "",
      note: initial?.note ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field
        label="Category"
        htmlFor="category"
        error={errors.category?.message}
      >
        <Input
          id="category"
          placeholder="Hogwarts house"
          {...register("category")}
        />
      </Field>
      <Field label="Value" htmlFor="value" error={errors.value?.message}>
        <Input id="value" placeholder="Slytherin" {...register("value")} />
      </Field>
      <Field label="Note" htmlFor="note">
        <Input id="note" {...register("note")} />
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
