"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { MediaUploadField } from "@/components/admin/media/MediaUploadField";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FictionalInfluence } from "@/types/personal";
import {
  type FictionalInfluenceFormValues,
  fictionalInfluenceFormSchema,
} from "./fictionalInfluenceFormSchema";

type FictionalInfluenceFormProps = {
  initial?: FictionalInfluence;
  onSubmit: (values: FictionalInfluenceFormValues) => Promise<void>;
  onCancel: () => void;
};

export function FictionalInfluenceForm({
  initial,
  onSubmit,
  onCancel,
}: FictionalInfluenceFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FictionalInfluenceFormValues>({
    resolver: zodResolver(fictionalInfluenceFormSchema),
    defaultValues: {
      name: initial?.name ?? "",
      note: initial?.note ?? "",
      portraitMedia: initial?.portraitMedia ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Portrait" htmlFor="portraitMedia">
        <Controller
          control={control}
          name="portraitMedia"
          render={({ field }) => (
            <MediaUploadField
              value={field.value}
              onChange={field.onChange}
              area="fictional-influences"
            />
          )}
        />
      </Field>
      <Field label="Name" htmlFor="name" error={errors.name?.message}>
        <Input id="name" {...register("name")} />
      </Field>
      <Field label="Why this one" htmlFor="note">
        <Textarea id="note" rows={3} {...register("note")} />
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
