"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { StringListTextarea } from "@/components/admin/StringListTextarea";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Project } from "@/types/professional";
import { type ProjectFormValues, projectFormSchema } from "./projectFormSchema";

type ProjectFormProps = {
  initial?: Project;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  onCancel: () => void;
};

export function ProjectForm({ initial, onSubmit, onCancel }: ProjectFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: initial?.name ?? "",
      description: initial?.description ?? "",
      categories: initial?.categories ?? [],
      engineeringScope: initial?.engineeringScope ?? [],
      stack: initial?.stack ?? [],
      repo: initial?.links.repo ?? "",
      live: initial?.links.live ?? "",
      media: initial?.media ?? [],
      featured: initial?.featured ?? false,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Name" htmlFor="name" error={errors.name?.message}>
        <Input id="name" {...register("name")} />
      </Field>
      <Field label="Description" htmlFor="description">
        <Textarea id="description" rows={3} {...register("description")} />
      </Field>
      <Field label="Categories" htmlFor="categories" hint="One per line">
        <Controller
          control={control}
          name="categories"
          render={({ field }) => (
            <StringListTextarea
              id="categories"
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
      <Field
        label="Engineering scope"
        htmlFor="engineeringScope"
        hint="One per line"
      >
        <Controller
          control={control}
          name="engineeringScope"
          render={({ field }) => (
            <StringListTextarea
              id="engineeringScope"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Repo URL" htmlFor="repo">
          <Input id="repo" {...register("repo")} />
        </Field>
        <Field label="Live URL" htmlFor="live">
          <Input id="live" {...register("live")} />
        </Field>
      </div>
      <Field label="Media URLs" htmlFor="media" hint="One per line">
        <Controller
          control={control}
          name="media"
          render={({ field }) => (
            <StringListTextarea
              id="media"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </Field>
      <div className="flex items-center gap-2">
        <Controller
          control={control}
          name="featured"
          render={({ field }) => (
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
        <span className="text-sm text-foreground">Featured</span>
      </div>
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
