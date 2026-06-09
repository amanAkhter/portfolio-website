"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { MediaUploadField } from "@/components/admin/media/MediaUploadField";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Movie } from "@/types/personal";
import { type MovieFormValues, movieFormSchema } from "./movieFormSchema";

type MovieFormProps = {
  initial?: Movie;
  onSubmit: (values: MovieFormValues) => Promise<void>;
  onCancel: () => void;
};

export function MovieForm({ initial, onSubmit, onCancel }: MovieFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MovieFormValues>({
    resolver: zodResolver(movieFormSchema),
    defaultValues: {
      title: initial?.title ?? "",
      favorite: initial?.favorite ?? false,
      notes: initial?.notes ?? "",
      posterMedia: initial?.posterMedia ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Poster" htmlFor="posterMedia">
        <Controller
          control={control}
          name="posterMedia"
          render={({ field }) => (
            <MediaUploadField
              value={field.value}
              onChange={field.onChange}
              area="movies"
            />
          )}
        />
      </Field>
      <Field label="Title" htmlFor="title" error={errors.title?.message}>
        <Input id="title" {...register("title")} />
      </Field>
      <Field label="Notes" htmlFor="notes">
        <Textarea id="notes" rows={3} {...register("notes")} />
      </Field>
      <div className="flex items-center gap-2">
        <Controller
          control={control}
          name="favorite"
          render={({ field }) => (
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
        <span className="text-sm text-foreground">Favorite</span>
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
