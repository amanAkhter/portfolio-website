"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/admin/Field";
import { StringListTextarea } from "@/components/admin/StringListTextarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ProfessionalProfile } from "@/types/professional";
import { updateProfessionalProfile } from "./actions";
import {
  type ProfessionalProfileFormValues,
  professionalProfileFormSchema,
} from "./professionalProfileFormSchema";

type ProfessionalProfileManagerProps = {
  initial: ProfessionalProfile | null;
};

export function ProfessionalProfileManager({
  initial,
}: ProfessionalProfileManagerProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfessionalProfileFormValues>({
    resolver: zodResolver(professionalProfileFormSchema),
    defaultValues: {
      name: initial?.name ?? "",
      headline: initial?.headline ?? "",
      positioning: initial?.positioning ?? "",
      shortIntro: initial?.shortIntro ?? "",
      primarySpecialization: initial?.primarySpecialization ?? [],
      ecosystem: initial?.ecosystem ?? [],
    },
  });

  async function onSubmit(values: ProfessionalProfileFormValues) {
    await updateProfessionalProfile(values);
    toast.success("Profile saved");
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">Professional profile</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 max-w-xl space-y-4"
      >
        <Field label="Name" htmlFor="name" error={errors.name?.message}>
          <Input id="name" {...register("name")} />
        </Field>
        <Field
          label="Headline"
          htmlFor="headline"
          error={errors.headline?.message}
        >
          <Input id="headline" {...register("headline")} />
        </Field>
        <Field label="Positioning" htmlFor="positioning">
          <Textarea id="positioning" rows={2} {...register("positioning")} />
        </Field>
        <Field label="Short intro" htmlFor="shortIntro">
          <Textarea id="shortIntro" rows={3} {...register("shortIntro")} />
        </Field>
        <Field
          label="Primary specialization"
          htmlFor="primarySpecialization"
          hint="One per line"
        >
          <Controller
            control={control}
            name="primarySpecialization"
            render={({ field }) => (
              <StringListTextarea
                id="primarySpecialization"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Field>
        <Field label="Ecosystem" htmlFor="ecosystem" hint="One per line">
          <Controller
            control={control}
            name="ecosystem"
            render={({ field }) => (
              <StringListTextarea
                id="ecosystem"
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
