"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { StringListTextarea } from "@/components/admin/StringListTextarea";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Experience } from "@/types/professional";
import {
  type ExperienceFormValues,
  experienceFormSchema,
} from "./experienceFormSchema";

type ExperienceFormProps = {
  initial?: Experience;
  onSubmit: (values: ExperienceFormValues) => Promise<void>;
  onCancel: () => void;
};

export function ExperienceForm({
  initial,
  onSubmit,
  onCancel,
}: ExperienceFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceFormSchema),
    defaultValues: {
      company: initial?.company ?? "",
      role: initial?.role ?? "",
      summary: initial?.summary ?? "",
      periodStart: initial?.period.start ?? "",
      periodEnd: initial?.period.end ?? "",
      responsibilities: initial?.responsibilities ?? [],
      stack: initial?.stack ?? [],
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Company" htmlFor="company" error={errors.company?.message}>
        <Input id="company" {...register("company")} />
      </Field>
      <Field label="Role" htmlFor="role" error={errors.role?.message}>
        <Input id="role" {...register("role")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Period start" htmlFor="periodStart">
          <Input
            id="periodStart"
            placeholder="2023"
            {...register("periodStart")}
          />
        </Field>
        <Field label="Period end" htmlFor="periodEnd">
          <Input
            id="periodEnd"
            placeholder="Present"
            {...register("periodEnd")}
          />
        </Field>
      </div>
      <Field label="Summary" htmlFor="summary">
        <Textarea id="summary" rows={3} {...register("summary")} />
      </Field>
      <Field
        label="Responsibilities"
        htmlFor="responsibilities"
        hint="One per line"
      >
        <Controller
          control={control}
          name="responsibilities"
          render={({ field }) => (
            <StringListTextarea
              id="responsibilities"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </Field>
      <Field label="Stack" htmlFor="stack" hint="One per line">
        <Controller
          control={control}
          name="stack"
          render={({ field }) => (
            <StringListTextarea
              id="stack"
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
