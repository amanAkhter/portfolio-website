"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { SiteConfigResume } from "@/types/site";
import { updateResume } from "./actions";
import { PdfUploadField } from "./PdfUploadField";
import { type ResumeFormValues, resumeFormSchema } from "./resumeFormSchema";

type ResumeManagerProps = {
  initial: SiteConfigResume | null;
};

export function ResumeManager({ initial }: ResumeManagerProps) {
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm<ResumeFormValues>({
    resolver: zodResolver(resumeFormSchema),
    defaultValues: {
      fileUrl: initial?.fileUrl ?? "",
      fileName: initial?.fileName ?? "",
      isPublic: initial?.isPublic ?? false,
    },
  });
  const fileUrl = watch("fileUrl");
  const fileName = watch("fileName");

  async function onSubmit(values: ResumeFormValues) {
    await updateResume(values);
    toast.success("Résumé saved");
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">Résumé</h1>
      {initial?.updatedAt ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated {new Date(initial.updatedAt).toLocaleString()}
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 max-w-xl space-y-6"
      >
        <Field label="File" htmlFor="fileUrl">
          <PdfUploadField
            value={fileUrl}
            fileName={fileName}
            area="resume"
            onChange={(url, name) => {
              setValue("fileUrl", url, { shouldDirty: true });
              setValue("fileName", name, { shouldDirty: true });
            }}
          />
        </Field>

        <Controller
          control={control}
          name="isPublic"
          render={({ field }) => (
            <label htmlFor="isPublic" className="flex items-center gap-3">
              <Switch
                id="isPublic"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
              <span className="text-sm text-foreground">
                Public — visitors can download it directly
              </span>
            </label>
          )}
        />
        <p className="text-xs text-muted-foreground">
          When off, Contact shows a request form instead and the file URL is
          never sent to the browser.
        </p>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </form>
    </div>
  );
}
