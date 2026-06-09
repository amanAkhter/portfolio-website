"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field } from "@/components/admin/Field";
import { MediaUploadField } from "@/components/admin/media/MediaUploadField";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Book } from "@/types/personal";
import { type BookFormValues, bookFormSchema } from "./bookFormSchema";

type BookFormProps = {
  initial?: Book;
  onSubmit: (values: BookFormValues) => Promise<void>;
  onCancel: () => void;
};

export function BookForm({ initial, onSubmit, onCancel }: BookFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: {
      title: initial?.title ?? "",
      author: initial?.author ?? "",
      status: initial?.status ?? "wishlist",
      favorite: initial?.favorite ?? false,
      rating: initial?.rating ?? null,
      notes: initial?.notes ?? "",
      coverMedia: initial?.coverMedia ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Cover" htmlFor="coverMedia">
        <Controller
          control={control}
          name="coverMedia"
          render={({ field }) => (
            <MediaUploadField
              value={field.value}
              onChange={field.onChange}
              area="books"
            />
          )}
        />
      </Field>
      <Field label="Title" htmlFor="title" error={errors.title?.message}>
        <Input id="title" {...register("title")} />
      </Field>
      <Field label="Author" htmlFor="author">
        <Input id="author" {...register("author")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Status" htmlFor="status">
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reading">Reading</SelectItem>
                  <SelectItem value="finished">Finished</SelectItem>
                  <SelectItem value="wishlist">Wishlist</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field label="Rating (0–5)" htmlFor="rating">
          <Input
            id="rating"
            type="number"
            min={0}
            max={5}
            {...register("rating", {
              setValueAs: (v) => (v === "" ? null : Number(v)),
            })}
          />
        </Field>
      </div>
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
