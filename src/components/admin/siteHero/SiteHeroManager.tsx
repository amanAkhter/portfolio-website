"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/admin/Field";
import { MediaUploadField } from "@/components/admin/media/MediaUploadField";
import { StringListTextarea } from "@/components/admin/StringListTextarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SiteConfigHero } from "@/types/site";
import { updateSiteHero } from "./actions";
import {
  type SiteHeroFormValues,
  siteHeroFormSchema,
} from "./siteHeroFormSchema";

type SiteHeroManagerProps = {
  initial: SiteConfigHero | null;
};

export function SiteHeroManager({ initial }: SiteHeroManagerProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<SiteHeroFormValues>({
    resolver: zodResolver(siteHeroFormSchema),
    defaultValues: {
      professionalPortrait: initial?.professionalPortrait ?? "",
      personalPortrait: initial?.personalPortrait ?? "",
      professionalAlt: initial?.professionalAlt ?? "",
      personalAlt: initial?.personalAlt ?? "",
      taglines: initial?.taglines ?? [],
    },
  });

  async function onSubmit(values: SiteHeroFormValues) {
    await updateSiteHero(values);
    toast.success("Hero saved");
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">Hero</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 max-w-xl space-y-4"
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Professional portrait" htmlFor="professionalPortrait">
            <Controller
              control={control}
              name="professionalPortrait"
              render={({ field }) => (
                <MediaUploadField
                  value={field.value}
                  onChange={field.onChange}
                  area="hero"
                />
              )}
            />
          </Field>
          <Field label="Personal portrait" htmlFor="personalPortrait">
            <Controller
              control={control}
              name="personalPortrait"
              render={({ field }) => (
                <MediaUploadField
                  value={field.value}
                  onChange={field.onChange}
                  area="hero"
                />
              )}
            />
          </Field>
        </div>
        <Field label="Professional alt text" htmlFor="professionalAlt">
          <Input id="professionalAlt" {...register("professionalAlt")} />
        </Field>
        <Field label="Personal alt text" htmlFor="personalAlt">
          <Input id="personalAlt" {...register("personalAlt")} />
        </Field>
        <Field label="Taglines" htmlFor="taglines" hint="One per line">
          <Controller
            control={control}
            name="taglines"
            render={({ field }) => (
              <StringListTextarea
                id="taglines"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Field>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </form>
    </div>
  );
}
