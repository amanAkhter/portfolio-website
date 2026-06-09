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
import { Switch } from "@/components/ui/switch";
import type { MusicEntry } from "@/types/personal";
import { AudioUploadField } from "./AudioUploadField";
import { type MusicFormValues, musicFormSchema } from "./musicFormSchema";

type MusicFormProps = {
  initial?: MusicEntry;
  onSubmit: (values: MusicFormValues) => Promise<void>;
  onCancel: () => void;
};

export function MusicForm({ initial, onSubmit, onCancel }: MusicFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MusicFormValues>({
    resolver: zodResolver(musicFormSchema),
    defaultValues: {
      title: initial?.title ?? "",
      artist: initial?.artist ?? "",
      section: initial?.section ?? "personal",
      favorite: initial?.favorite ?? false,
      spotify: initial?.links.spotify ?? "",
      youtube: initial?.links.youtube ?? "",
      appleMusic: initial?.links.appleMusic ?? "",
      audio: initial?.audio,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Title" htmlFor="title" error={errors.title?.message}>
        <Input id="title" {...register("title")} />
      </Field>
      <Field label="Artist" htmlFor="artist">
        <Input id="artist" {...register("artist")} />
      </Field>
      <Field label="Section" htmlFor="section">
        <Controller
          control={control}
          name="section"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="section" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Spotify" htmlFor="spotify">
          <Input id="spotify" {...register("spotify")} />
        </Field>
        <Field label="YouTube" htmlFor="youtube">
          <Input id="youtube" {...register("youtube")} />
        </Field>
        <Field label="Apple Music" htmlFor="appleMusic">
          <Input id="appleMusic" {...register("appleMusic")} />
        </Field>
      </div>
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
      <Field label="Audio (mp3/m4a)" htmlFor="audio">
        <Controller
          control={control}
          name="audio"
          render={({ field }) => (
            <AudioUploadField value={field.value} onChange={field.onChange} />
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
