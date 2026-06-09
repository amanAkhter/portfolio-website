"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { ContactSettings } from "@/types/professional";
import { updateContactSettings } from "./actions";
import {
  type ContactSettingsFormValues,
  contactSettingsFormSchema,
} from "./contactSettingsFormSchema";

type ContactSettingsManagerProps = {
  initial: ContactSettings | null;
};

export function ContactSettingsManager({
  initial,
}: ContactSettingsManagerProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ContactSettingsFormValues>({
    resolver: zodResolver(contactSettingsFormSchema),
    defaultValues: {
      email: initial?.email ?? "",
      github: initial?.github ?? "",
      linkedin: initial?.linkedin ?? "",
      portfolioUrl: initial?.portfolioUrl ?? "",
      resendToAddress: initial?.resendToAddress ?? "",
      needsReview: initial?.needsReview ?? true,
    },
  });

  async function onSubmit(values: ContactSettingsFormValues) {
    await updateContactSettings(values);
    toast.success("Contact settings saved");
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">Contact</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 max-w-xl space-y-4"
      >
        <Field label="Email" htmlFor="email">
          <Input id="email" {...register("email")} />
        </Field>
        <Field label="GitHub" htmlFor="github">
          <Input id="github" {...register("github")} />
        </Field>
        <Field label="LinkedIn" htmlFor="linkedin">
          <Input id="linkedin" {...register("linkedin")} />
        </Field>
        <Field label="Portfolio URL" htmlFor="portfolioUrl">
          <Input id="portfolioUrl" {...register("portfolioUrl")} />
        </Field>
        <Field
          label="Resend recipient address"
          htmlFor="resendToAddress"
          hint="Where contact-form submissions get delivered"
        >
          <Input id="resendToAddress" {...register("resendToAddress")} />
        </Field>
        <div className="flex items-center gap-2">
          <Controller
            control={control}
            name="needsReview"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
          <span className="text-sm text-foreground">
            Needs review (shows a banner on the public page)
          </span>
        </div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </form>
    </div>
  );
}
