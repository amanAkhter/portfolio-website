"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { StringListTextarea } from "@/components/admin/StringListTextarea";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Education } from "@/types/professional";
import {
  type EducationFormValues,
  educationFormSchema,
} from "./educationFormSchema";

type EducationFormProps = {
  initial?: Education;
  onSubmit: (values: EducationFormValues) => Promise<void>;
  onCancel: () => void;
};

export function EducationForm({
  initial,
  onSubmit,
  onCancel,
}: EducationFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EducationFormValues>({
    resolver: zodResolver(educationFormSchema),
    defaultValues: {
      institution: initial?.institution ?? "",
      degree: initial?.degree ?? "",
      field: initial?.field ?? "",
      periodStart: initial?.period.start ?? "",
      periodEnd: initial?.period.end ?? "",
      details: initial?.details ?? [],
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field
        label="Institution"
        htmlFor="institution"
        error={errors.institution?.message}
      >
        <Input id="institution" {...register("institution")} />
      </Field>
      <Field label="Degree" htmlFor="degree" error={errors.degree?.message}>
        <Input id="degree" {...register("degree")} />
      </Field>
      <Field label="Field of study" htmlFor="field">
        <Input id="field" {...register("field")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Period start" htmlFor="periodStart">
          <Input id="periodStart" {...register("periodStart")} />
        </Field>
        <Field label="Period end" htmlFor="periodEnd">
          <Input
            id="periodEnd"
            placeholder="Present"
            {...register("periodEnd")}
          />
        </Field>
      </div>
      <Field label="Details" htmlFor="details" hint="One per line">
        <Controller
          control={control}
          name="details"
          render={({ field }) => (
            <StringListTextarea
              id="details"
              value={field.value}
              onChange={field.onChange}
            />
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
