"use client";

import * as React from "react";
import Link from "next/link";

import { BloomLoader } from "@/components/ui/bloom-loader";
import { FadeImage } from "@/components/ui/fade-image";
import { ButtonLoading } from "@/components/ui/button-loading";
import { Input } from "@/components/ui/input";
import { DictateButton } from "@/components/ui/dictate-button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import type { Character, GeneratedImage, Story, StoryDetail } from "@/interface";
import { apiFetch, jsonBody, useApi, useRefreshStoryLists } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { Garden } from "@/components/paper/garden";
import { StylePicker, UsageNote, useGenerationUsage } from "./style-picker";
import { useI18n } from "@/components/i18n/i18n-provider";
import { langOf } from "@/lib/i18n/config";

const NEW_STORY = "__new__";
/** The API's limit for a description it will draw. */
const MAX_DESCRIPTION = 1000;

/** What shows on the picture while it is drawn; says so if it takes long. */
function Drawing({ over }: { over: boolean }) {
  const { t } = useI18n();
  const [slow, setSlow] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 9000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center",
        over ? "bg-[color-mix(in_oklab,var(--color-paper)_86%,transparent)]" : "pb-24",
      )}
    >
      <BloomLoader label={t("character.drawing")} className="flex-col" />
      {slow && <p className="text-sm text-ink-2">{t("character.drawing.slow")}</p>}
    </div>
  );
}

interface CharacterComposerProps {
  /** Save into this story. Without it, the composer asks which story (or a new one). */
  storyId?: string;
  /** "dialog" stacks everything; "page" puts the preview beside the fields on wide screens. */
  layout?: "dialog" | "page";
  /** Give this character, saved earlier without a picture, its picture instead of adding a new one. */
  character?: Character;
  onSaved?: (character: Character, story: { id: string; name: string }) => void;
}

type Field = "name" | "prompt" | "story" | "newStory";

/**
 * Name and describe a character, then save it to a story: with a picture (pick a style, generate,
 * regenerate until it's right) or without one for now. Used by the story page's dialog and by the Quick Generate page.
 */
export function CharacterComposer({ storyId, layout = "dialog", character: existing, onSaved }: CharacterComposerProps) {
  const { toast } = useToast();
  const { t, rich, errorText } = useI18n();
  const refreshLists = useRefreshStoryLists();
  const { data: usageData, isLoading: usageLoading, mutate: mutateUsage } = useGenerationUsage();
  const usage = usageData?.data;
  // Only the Quick Generate page needs the caller's stories.
  const { data: storiesData, isLoading: storiesLoading } = useApi<Story[]>(storyId ? null : "/me/stories?limit=50");
  const stories = React.useMemo(() => storiesData?.data ?? [], [storiesData]);

  const [name, setName] = React.useState(existing?.name ?? "");
  const [prompt, setPrompt] = React.useState(existing?.prompt ?? "");
  const [style, setStyle] = React.useState<string | null>(null);
  const [targetStory, setTargetStory] = React.useState("");
  const [newStoryName, setNewStoryName] = React.useState("");
  const [generated, setGenerated] = React.useState<GeneratedImage | null>(null);
  const [errors, setErrors] = React.useState<Partial<Record<Field, string | null>>>({});
  const [generating, setGenerating] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [listening, setListening] = React.useState(false);
  const [saved, setSaved] = React.useState<{ story: { id: string; name: string }; name: string } | null>(null);
  const ids = React.useId();
  const fieldId = (f: Field) => `${ids}-${f}`;

  // Default the picker to the first story once the list arrives.
  React.useEffect(() => {
    if (!storyId && !targetStory && !storiesLoading) setTargetStory(stories[0]?.id ?? NEW_STORY);
  }, [storyId, targetStory, storiesLoading, stories]);

  const check = (field: Field, value: string): string | null => {
    const v = value.trim();
    if (field === "name") return v ? null : t("character.name.required");
    if (field === "prompt") return v ? null : t("character.description.required");
    if (field === "story") return v ? null : t("character.save.storyRequired");
    if (field === "newStory") return v ? null : t("character.save.newStoryRequired");
    return null;
  };
  const blur = (field: Field, value: string) => () => {
    if (value.trim()) setErrors((e) => ({ ...e, [field]: check(field, value) }));
  };
  const change = (field: Field, set: (v: string) => void) => (value: string) => {
    set(value);
    if (errors[field] && !check(field, value)) setErrors((e) => ({ ...e, [field]: null }));
  };
  const focusFirst = (found: Partial<Record<Field, string | null>>) => {
    const first = (Object.keys(found) as Field[]).find((f) => found[f]);
    if (first) document.getElementById(fieldId(first))?.focus();
  };

  const generate = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = { prompt: check("prompt", prompt) };
    setErrors((er) => ({ ...er, ...found }));
    if (found.prompt) return focusFirst(found);
    setGenerating(true);
    setSaved(null);
    try {
      const image = await apiFetch<GeneratedImage>("/characters/generate", {
        method: "POST",
        body: jsonBody({ prompt, ...(style ? { style } : {}) }),
      });
      setGenerated(image);
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("character.generate.failed"),
        description: errorText(error),
      });
    } finally {
      setGenerating(false);
      mutateUsage();
    }
  };

  const save = async () => {
    if (existing && !generated) return;
    const found: Partial<Record<Field, string | null>> = { name: check("name", name) };
    if (!storyId) {
      found.story = check("story", targetStory);
      if (targetStory === NEW_STORY) found.newStory = check("newStory", newStoryName);
    }
    setErrors((er) => ({ ...er, ...found }));
    if (Object.values(found).some(Boolean)) return focusFirst(found);

    setSaving(true);
    try {
      let story: { id: string; name: string };
      if (storyId) {
        story = { id: storyId, name: "" };
      } else if (targetStory === NEW_STORY) {
        const created = await apiFetch<StoryDetail>("/stories", {
          method: "POST",
          body: jsonBody({ name: newStoryName.trim(), description: "", is_public: false }),
        });
        story = { id: created.id, name: created.name };
        setTargetStory(created.id);
        setNewStoryName("");
      } else {
        const picked = stories.find((s) => s.id === targetStory);
        story = { id: targetStory, name: picked?.name ?? t("character.yourStory") };
      }
      const description = prompt.trim();
      const character = await apiFetch<Character>(
        existing ? `/characters/${existing.id}` : `/stories/${story.id}/characters`,
        {
          method: existing ? "PATCH" : "POST",
          body: jsonBody({
            name: name.trim(),
            ...(description ? { prompt: description } : {}),
            ...(generated ? { generation_id: generated.generation_id } : {}),
          }),
        },
      );
      onSaved?.(character, story);
      refreshLists();
      setSaved({ story, name: character.name });
      setGenerated(null);
      setName("");
      setPrompt("");
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("character.save.failed"),
        description: errorText(error),
      });
    } finally {
      setSaving(false);
    }
  };

  const busy = generating || saving;
  const fieldError = (f: Field) =>
    errors[f] ? (
      <p id={`${fieldId(f)}-error`} className="text-sm text-[var(--color-error)]">
        {errors[f]}
      </p>
    ) : null;
  const describedBy = (f: Field) => (errors[f] ? `${fieldId(f)}-error` : undefined);

  const preview = (
    <div
      className="grained relative isolate aspect-square w-full overflow-hidden rounded-card bg-meadow"
      aria-live="polite"
      aria-busy={generating || undefined}
    >
      {generated ? (
        <FadeImage
          key={generated.generation_id}
          className="tear-in h-full w-full object-cover"
          src={generated.image_url}
          alt={name ? t("character.preview.altNamed", { name }) : t("character.preview.alt")}
          width={512}
          height={512}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-6 pb-24 text-center text-xl font-semibold leading-tight text-ink">
          <Garden variant="low" sparse seed={12} className="-z-10 h-[22%]" />
          {!generating && <span>{t("character.preview")}</span>}
        </div>
      )}
      {/* Also covers the last picture while a new one is drawn. */}
      {generating && <Drawing over={!!generated} />}
    </div>
  );

  return (
    <form
      onSubmit={generate}
      noValidate
      className={cn("grid gap-6", layout === "page" && "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-10")}
    >
      <div className="grid gap-3">
        {preview}
        {generated?.prompt_en && (
          <p className="text-sm text-ink-soft">
            {t("character.promptUsed")} <span lang="en">{generated.prompt_en}</span>
          </p>
        )}
      </div>
      <div className="grid gap-5">
        {saved && (
          <p className="rounded-stock bg-meadow p-4" role="status">
            {storyId
              ? t("character.saved.here", { name: saved.name })
              : rich("character.saved.to", {
                  name: saved.name,
                  story: (
                    <Link href={`/app/story/${saved.story.id}`} className="link" lang={langOf(saved.story.name)}>
                      {saved.story.name}
                    </Link>
                  ),
                })}
          </p>
        )}
        <div className="grid gap-2">
          <Label htmlFor={fieldId("name")}>{t("character.name")}</Label>
          <Input
            id={fieldId("name")}
            name="name"
            value={name}
            onChange={(e) => change("name", setName)(e.target.value)}
            onBlur={blur("name", name)}
            // Enter goes on to the description; it must not draw a picture from a name.
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault();
              document.getElementById(fieldId("prompt"))?.focus();
            }}
            maxLength={120}
            placeholder={t("character.name.placeholder")}
            disabled={busy}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name")}
          />
          {fieldError("name")}
        </div>
        <div className="grid gap-2">
          <div className="flex min-h-[46px] items-end justify-between gap-3">
            <Label htmlFor={fieldId("prompt")} className="whitespace-nowrap pb-1">
              {t("character.description")}
            </Label>
            <DictateButton
              value={prompt}
              onText={change("prompt", setPrompt)}
              onListening={setListening}
              maxLength={MAX_DESCRIPTION}
              disabled={busy}
            />
          </div>
          <Textarea
            id={fieldId("prompt")}
            name="prompt"
            value={prompt}
            onChange={(e) => change("prompt", setPrompt)(e.target.value)}
            onBlur={blur("prompt", prompt)}
            maxLength={MAX_DESCRIPTION}
            // The microphone is writing; typing at the same time would be lost.
            readOnly={listening}
            lang={langOf(prompt)}
            placeholder={t("character.description.placeholder")}
            disabled={busy}
            aria-invalid={errors.prompt ? true : undefined}
            aria-describedby={describedBy("prompt") ?? `${fieldId("prompt")}-hint`}
          />
          <div className="flex items-start justify-between gap-4">
            {fieldError("prompt") ?? (
              <p id={`${fieldId("prompt")}-hint`} className="text-sm text-ink-soft" aria-live="polite">
                {t(listening ? "dictate.listening" : "character.description.hint")}
              </p>
            )}
            <span className="shrink-0 text-sm text-ink-soft num" aria-hidden="true">
              {prompt.length}/{MAX_DESCRIPTION}
            </span>
          </div>
        </div>
        <StylePicker value={style} onChange={setStyle} disabled={busy} />
        <UsageNote usage={usage} isLoading={usageLoading} />
        <div className="flex flex-wrap gap-3">
          <ButtonLoading
            type="submit"
            variant={generated ? "outline" : "default"}
            isLoading={generating}
            disabled={busy || usage?.remaining === 0}
          >
            {generating ? t("character.generating") : generated ? t("character.regenerate") : t("character.generate")}
          </ButtonLoading>
        </div>

        {(!existing || generated) && (
          <fieldset className="grid gap-5 border-t border-rule pt-5" disabled={busy}>
            <legend className="visually-hidden">{t("character.save.legend")}</legend>
            {!storyId && (
              <div className="grid gap-2">
                <Label htmlFor={fieldId("story")}>{t("character.save.story")}</Label>
                <select
                  id={fieldId("story")}
                  className="field"
                  value={targetStory}
                  onChange={(e) => change("story", setTargetStory)(e.target.value)}
                  aria-invalid={errors.story ? true : undefined}
                  aria-describedby={describedBy("story")}
                >
                  {storiesLoading && <option value="">{t("character.save.loadingStories")}</option>}
                  {stories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                  <option value={NEW_STORY}>{t("character.save.newStory")}</option>
                </select>
                {fieldError("story")}
                {targetStory === NEW_STORY && (
                  <div className="grid gap-2 pt-2">
                    <Label htmlFor={fieldId("newStory")}>{t("character.save.newStoryName")}</Label>
                    <Input
                      id={fieldId("newStory")}
                      value={newStoryName}
                      onKeyDown={(e) => {
                        // Enter here must not draw a picture.
                        if (e.key === "Enter") e.preventDefault();
                      }}
                      onChange={(e) => change("newStory", setNewStoryName)(e.target.value)}
                      onBlur={blur("newStory", newStoryName)}
                      placeholder={t("story.name.placeholder")}
                      aria-invalid={errors.newStory ? true : undefined}
                      aria-describedby={describedBy("newStory")}
                    />
                    {fieldError("newStory")}
                    <p className="text-sm text-ink-soft">{t("character.save.newStoryHint")}</p>
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <ButtonLoading type="button" variant={generated ? "default" : "outline"} isLoading={saving} onClick={save}>
                {t(generated ? "character.save" : "character.save.noPicture")}
              </ButtonLoading>
              {!generated && <p className="text-sm text-ink-soft">{t("character.save.later")}</p>}
            </div>
          </fieldset>
        )}
      </div>
    </form>
  );
}
