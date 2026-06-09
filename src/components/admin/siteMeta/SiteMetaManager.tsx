"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { SiteConfigMeta } from "@/types/site";
import { updateSiteMeta } from "./actions";
import {
  type SiteMetaFormValues,
  siteMetaFormSchema,
} from "./siteMetaFormSchema";

type SiteMetaManagerProps = {
  initial: SiteConfigMeta | null;
};

export function SiteMetaManager({ initial }: SiteMetaManagerProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SiteMetaFormValues>({
    resolver: zodResolver(siteMetaFormSchema),
    defaultValues: {
      siteTitle: initial?.siteTitle ?? "",
      description: initial?.description ?? "",
      github: initial?.social.github ?? "",
      linkedin: initial?.social.linkedin ?? "",
      email: initial?.social.email ?? "",
      portfolioUrl: initial?.social.portfolioUrl ?? "",
      needsReview: initial?.needsReview ?? true,
    },
  });

  async function onSubmit(values: SiteMetaFormValues) {
    await updateSiteMeta({
      siteTitle: values.siteTitle,
      description: values.description,
      social: {
        github: values.github,
        linkedin: values.linkedin,
        email: values.email,
        portfolioUrl: values.portfolioUrl,
      },
      needsReview: values.needsReview,
    });
    toast.success("Meta saved");
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">Site meta</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 max-w-xl space-y-4"
      >
        <Field
          label="Site title"
          htmlFor="siteTitle"
          error={errors.siteTitle?.message}
        >
          <Input id="siteTitle" {...register("siteTitle")} />
        </Field>
        <Field label="Description" htmlFor="description">
          <Textarea id="description" rows={2} {...register("description")} />
        </Field>
        <Field label="GitHub" htmlFor="github">
          <Input id="github" {...register("github")} />
        </Field>
        <Field label="LinkedIn" htmlFor="linkedin">
          <Input id="linkedin" {...register("linkedin")} />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" {...register("email")} />
        </Field>
        <Field label="Portfolio URL" htmlFor="portfolioUrl">
          <Input id="portfolioUrl" {...register("portfolioUrl")} />
        </Field>
        <div className="flex items-center gap-2">
          <Controller
            control={control}
            name="needsReview"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
          <span className="text-sm text-foreground">Needs review</span>
        </div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </form>
    </div>
  );
}
