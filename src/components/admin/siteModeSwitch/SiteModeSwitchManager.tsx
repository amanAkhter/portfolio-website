"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SiteConfigModeSwitch } from "@/types/site";
import { updateSiteModeSwitch } from "./actions";
import {
  type SiteModeSwitchFormValues,
  siteModeSwitchFormSchema,
} from "./siteModeSwitchFormSchema";

type SiteModeSwitchManagerProps = {
  initial: SiteConfigModeSwitch | null;
};

export function SiteModeSwitchManager({ initial }: SiteModeSwitchManagerProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SiteModeSwitchFormValues>({
    resolver: zodResolver(siteModeSwitchFormSchema),
    defaultValues: {
      professionalLabel: initial?.professionalLabel ?? "Build",
      personalLabel: initial?.personalLabel ?? "Being",
    },
  });

  async function onSubmit(values: SiteModeSwitchFormValues) {
    await updateSiteModeSwitch(values);
    toast.success("Mode switch saved");
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">Mode switch</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 max-w-sm space-y-4"
      >
        <Field
          label="Professional label"
          htmlFor="professionalLabel"
          error={errors.professionalLabel?.message}
        >
          <Input id="professionalLabel" {...register("professionalLabel")} />
        </Field>
        <Field
          label="Personal label"
          htmlFor="personalLabel"
          error={errors.personalLabel?.message}
        >
          <Input id="personalLabel" {...register("personalLabel")} />
        </Field>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </form>
    </div>
  );
}
