"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/admin/Field";
import { StringListTextarea } from "@/components/admin/StringListTextarea";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { PersonalProfile } from "@/types/personal";
import { updatePersonalProfile } from "./actions";
import {
  type PersonalProfileFormValues,
  personalProfileFormSchema,
} from "./personalProfileFormSchema";

type PersonalProfileManagerProps = {
  initial: PersonalProfile | null;
};

export function PersonalProfileManager({
  initial,
}: PersonalProfileManagerProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonalProfileFormValues>({
    resolver: zodResolver(personalProfileFormSchema),
    defaultValues: {
      headline: initial?.headline ?? "",
      intro: initial?.intro ?? "",
      oneLiners: initial?.oneLiners ?? [],
    },
  });

  async function onSubmit(values: PersonalProfileFormValues) {
    await updatePersonalProfile(values);
    toast.success("Profile saved");
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">Personal profile</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 max-w-xl space-y-4"
      >
        <Field
          label="Headline"
          htmlFor="headline"
          error={errors.headline?.message}
        >
          <Textarea id="headline" rows={2} {...register("headline")} />
        </Field>
        <Field label="Intro" htmlFor="intro">
          <Textarea id="intro" rows={3} {...register("intro")} />
        </Field>
        <Field label="One-liners" htmlFor="oneLiners" hint="One per line">
          <Controller
            control={control}
            name="oneLiners"
            render={({ field }) => (
              <StringListTextarea
                id="oneLiners"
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
