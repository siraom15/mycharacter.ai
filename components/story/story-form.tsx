"use client";

import { useId, useState } from "react";
import { ButtonLoading } from "@/components/ui/button-loading";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/components/i18n/i18n-provider";

export interface StoryFormValues {
  name: string;
  description: string;
  is_public: boolean;
}

interface StoryFormProps {
  initial?: StoryFormValues;
  submitLabel: string;
  onSubmit: (values: StoryFormValues) => Promise<void>;
}

/** Name, description and visibility for a story. Enter submits; a missing name shows at the field. */
export function StoryForm({ initial, submitLabel, onSubmit }: StoryFormProps) {
  const { t } = useI18n();
  const id = useId();
  const [values, setValues] = useState<StoryFormValues>(initial ?? { name: "", description: "", is_public: false });
  const [nameError, setNameError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const checkName = (v: string) => (v.trim() ? null : t("story.name.required"));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = checkName(values.name);
    setNameError(error);
    if (error) {
      document.getElementById(`${id}-name`)?.focus();
      return;
    }
    setBusy(true);
    try {
      await onSubmit({ ...values, name: values.name.trim(), description: values.description.trim() });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-6">
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-name`}>{t("story.name")}</Label>
          <Input
            id={`${id}-name`}
            name="name"
            value={values.name}
            onChange={(e) => {
              const name = e.target.value;
              setValues((v) => ({ ...v, name }));
              if (nameError && !checkName(name)) setNameError(null);
            }}
            onBlur={() => values.name && setNameError(checkName(values.name))}
            placeholder={t("story.name.placeholder")}
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? `${id}-name-error` : undefined}
            disabled={busy}
          />
          {nameError && (
            <p id={`${id}-name-error`} className="text-sm text-[var(--color-error)]">
              {nameError}
            </p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-description`}>
            {t("story.description")} <span className="font-medium text-ink-soft">{t("common.optional")}</span>
          </Label>
          <Input
            id={`${id}-description`}
            name="description"
            value={values.description}
            onChange={(e) => {
              const description = e.target.value;
              setValues((v) => ({ ...v, description }));
            }}
            placeholder={t("story.description.placeholder")}
            disabled={busy}
          />
        </div>
        <div className="flex items-center gap-3">
          <Switch
            id={`${id}-public`}
            checked={values.is_public}
            onCheckedChange={(is_public) => setValues((v) => ({ ...v, is_public }))}
            disabled={busy}
          />
          <Label htmlFor={`${id}-public`}>{t("story.public")}</Label>
        </div>
        <p className="text-sm text-ink-soft">{t("story.public.hint")}</p>
      </div>
      <DialogFooter>
        <ButtonLoading type="submit" isLoading={busy}>
          {submitLabel}
        </ButtonLoading>
      </DialogFooter>
    </form>
  );
}
