"use client";

import { useState } from "react";
import { DictateButton } from "@/components/ui/dictate-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/components/i18n/i18n-provider";
import { langOf } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

interface SpeakFieldProps {
  id: string;
  name?: string;
  label: string;
  optional?: boolean;
  value: string;
  onValue: (value: string) => void;
  onBlur?: () => void;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  maxLength: number;
  placeholder?: string;
  hint?: string;
  error?: string | null;
  disabled?: boolean;
  /** A large text box with a character count instead of one line. */
  multiline?: boolean;
  /** Extra classes for the text box, e.g. a smaller height. */
  className?: string;
}

/** A labelled text field you can type in or speak into, with its hint or error below. */
export function SpeakField({
  id,
  name,
  label,
  optional,
  value,
  onValue,
  onBlur,
  onKeyDown,
  maxLength,
  placeholder,
  hint,
  error,
  disabled,
  multiline,
  className,
}: SpeakFieldProps) {
  const { t } = useI18n();
  const [listening, setListening] = useState(false);
  const note = error ?? (listening ? t("dictate.listening") : hint);

  const shared = {
    id,
    name,
    value,
    onBlur,
    maxLength,
    placeholder,
    disabled,
    // The microphone is writing; typing at the same time would be lost.
    readOnly: listening,
    lang: langOf(value),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": note ? `${id}-note` : undefined,
  };

  return (
    <div className="grid gap-2">
      <div className="flex min-h-[46px] items-end justify-between gap-3">
        <Label htmlFor={id} className="pb-1">
          {label}
          {optional && <span className="font-medium text-ink-soft"> {t("common.optional")}</span>}
        </Label>
        <DictateButton
          field={label}
          value={value}
          onText={onValue}
          onListening={setListening}
          maxLength={maxLength}
          singleLine={!multiline}
          disabled={disabled}
        />
      </div>
      {multiline ? (
        <Textarea {...shared} className={className} onChange={(e) => onValue(e.target.value)} />
      ) : (
        <Input {...shared} className={className} onChange={(e) => onValue(e.target.value)} onKeyDown={onKeyDown} />
      )}
      {(note || multiline) && (
        <div className="flex items-start justify-between gap-4">
          <p
            id={`${id}-note`}
            className={cn("text-sm", error ? "text-[var(--color-error)]" : "text-ink-soft")}
            aria-live="polite"
          >
            {note}
          </p>
          {multiline && (
            <span className="shrink-0 text-sm text-ink-soft num" aria-hidden="true">
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
