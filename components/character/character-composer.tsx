"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";

import { ButtonLoading } from "@/components/ui/button-loading";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import type { Character, GeneratedImage, Story, StoryDetail } from "@/interface";
import { apiFetch, jsonBody, useApi, useRefreshStoryLists } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { StylePicker, UsageNote, useGenerationUsage } from "./style-picker";

const NEW_STORY = "__new__";

interface CharacterComposerProps {
  /** Save into this story. Without it, the composer asks which story (or a new one). */
  storyId?: string;
  /** "dialog" stacks everything; "page" puts the preview beside the fields on wide screens. */
  layout?: "dialog" | "page";
  onSaved?: (character: Character, story: { id: string; name: string }) => void;
}

type Field = "name" | "prompt" | "story" | "newStory";

/**
 * Describe a character, pick a style, generate, regenerate until it's right, then save it
 * to a story. Used by the story page's dialog and by the Quick Generate page.
 */
export function CharacterComposer({ storyId, layout = "dialog", onSaved }: CharacterComposerProps) {
  const { toast } = useToast();
  const refreshLists = useRefreshStoryLists();
  const { data: usageData, mutate: mutateUsage } = useGenerationUsage();
  const usage = usageData?.data;
  // Only the Quick Generate page needs the caller's stories.
  const { data: storiesData, isLoading: storiesLoading } = useApi<Story[]>(storyId ? null : "/me/stories?limit=50");
  const stories = React.useMemo(() => storiesData?.data ?? [], [storiesData]);

  const [name, setName] = React.useState("");
  const [prompt, setPrompt] = React.useState("");
  const [style, setStyle] = React.useState<string | null>(null);
  const [targetStory, setTargetStory] = React.useState("");
  const [newStoryName, setNewStoryName] = React.useState("");
  const [generated, setGenerated] = React.useState<GeneratedImage | null>(null);
  const [errors, setErrors] = React.useState<Partial<Record<Field, string | null>>>({});
  const [generating, setGenerating] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState<{ story: { id: string; name: string }; name: string } | null>(null);
  const ids = React.useId();
  const fieldId = (f: Field) => `${ids}-${f}`;

  // Default the picker to the first story once the list arrives.
  React.useEffect(() => {
    if (!storyId && !targetStory && !storiesLoading) setTargetStory(stories[0]?.id ?? NEW_STORY);
  }, [storyId, targetStory, storiesLoading, stories]);

  const check = (field: Field, value: string): string | null => {
    const v = value.trim();
    if (field === "name") return v ? null : "Give the character a name.";
    if (field === "prompt") return v ? null : "Describe what the character looks like.";
    if (field === "story") return v ? null : "Choose a story.";
    if (field === "newStory") return v ? null : "Name the new story.";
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
        title: "Couldn't generate the character",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setGenerating(false);
      mutateUsage();
    }
  };

  const save = async () => {
    if (!generated) return;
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
        story = { id: targetStory, name: picked?.name ?? "your story" };
      }
      const character = await apiFetch<Character>(`/stories/${story.id}/characters`, {
        method: "POST",
        body: jsonBody({ name: name.trim(), prompt, generation_id: generated.generation_id }),
      });
      onSaved?.(character, story);
      refreshLists();
      setSaved({ story, name: character.name });
      setGenerated(null);
      setName("");
      setPrompt("");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Couldn't save the character",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const busy = generating || saving;
  const errorText = (f: Field) =>
    errors[f] ? (
      <p id={`${fieldId(f)}-error`} className="text-sm text-[var(--color-error)]">
        {errors[f]}
      </p>
    ) : null;
  const describedBy = (f: Field) => (errors[f] ? `${fieldId(f)}-error` : undefined);

  const preview = (
    <div
      className="paper-2 relative aspect-square w-full overflow-hidden rounded-stock"
      aria-live="polite"
      aria-busy={generating || undefined}
    >
      {generated ? (
        <Image
          key={generated.generation_id}
          className="tear-in h-full w-full object-cover"
          src={generated.image_url}
          alt={name ? `Generated portrait of ${name}` : "Generated character"}
          width={512}
          height={512}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-6 text-center text-ink-soft">
          {generating ? (
            <span className="motion-safe:animate-pulse">Drawing your character…</span>
          ) : (
            <span>Your character appears here.</span>
          )}
        </div>
      )}
    </div>
  );

  return (
    <form
      onSubmit={generate}
      noValidate
      className={cn("grid gap-6", layout === "page" && "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-10")}
    >
      {preview}
      <div className="grid gap-5">
        {saved && (
          <p className="rounded-stock bg-[color-mix(in_oklab,var(--color-mint)_35%,transparent)] p-4" role="status">
            {saved.name} was added to{" "}
            {storyId ? (
              "this story"
            ) : (
              <Link href={`/app/story/${saved.story.id}`} className="link">
                {saved.story.name}
              </Link>
            )}
            . Make another, or open the story.
          </p>
        )}
        <div className="grid gap-2">
          <Label htmlFor={fieldId("prompt")}>Description</Label>
          <Input
            id={fieldId("prompt")}
            name="prompt"
            value={prompt}
            onChange={(e) => change("prompt", setPrompt)(e.target.value)}
            onBlur={blur("prompt", prompt)}
            placeholder="Eg. A young wizard with round glasses and a lightning scar"
            disabled={busy}
            aria-invalid={errors.prompt ? true : undefined}
            aria-describedby={describedBy("prompt")}
          />
          {errorText("prompt")}
        </div>
        <StylePicker value={style} onChange={setStyle} disabled={busy} />
        <UsageNote usage={usage} />
        <div className="flex flex-wrap gap-3">
          <ButtonLoading
            type="submit"
            variant={generated ? "outline" : "default"}
            isLoading={generating}
            disabled={busy || usage?.remaining === 0}
          >
            {generating ? "Generating…" : generated ? "Regenerate" : "Generate Character"}
          </ButtonLoading>
        </div>

        {generated && (
          <fieldset className="grid gap-5 border-t border-rule pt-5" disabled={saving}>
            <legend className="visually-hidden">Save the character</legend>
            <div className="grid gap-2">
              <Label htmlFor={fieldId("name")}>Character Name</Label>
              <Input
                id={fieldId("name")}
                name="name"
                value={name}
                onChange={(e) => change("name", setName)(e.target.value)}
                onBlur={blur("name", name)}
                placeholder="Eg. Harry Potter"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={describedBy("name")}
              />
              {errorText("name")}
            </div>
            {!storyId && (
              <div className="grid gap-2">
                <Label htmlFor={fieldId("story")}>Save to story</Label>
                <select
                  id={fieldId("story")}
                  className="field"
                  value={targetStory}
                  onChange={(e) => change("story", setTargetStory)(e.target.value)}
                  aria-invalid={errors.story ? true : undefined}
                  aria-describedby={describedBy("story")}
                >
                  {storiesLoading && <option value="">Loading your stories…</option>}
                  {stories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                  <option value={NEW_STORY}>New story…</option>
                </select>
                {errorText("story")}
                {targetStory === NEW_STORY && (
                  <div className="grid gap-2 pt-2">
                    <Label htmlFor={fieldId("newStory")}>New story name</Label>
                    <Input
                      id={fieldId("newStory")}
                      value={newStoryName}
                      onChange={(e) => change("newStory", setNewStoryName)(e.target.value)}
                      onBlur={blur("newStory", newStoryName)}
                      placeholder="Eg. Harry Potter, Lord of the rings, ..."
                      aria-invalid={errors.newStory ? true : undefined}
                      aria-describedby={describedBy("newStory")}
                    />
                    {errorText("newStory")}
                    <p className="text-sm text-ink-soft">New stories start private. You can make them public later.</p>
                  </div>
                )}
              </div>
            )}
            <div>
              <ButtonLoading type="button" isLoading={saving} onClick={save}>
                Save character
              </ButtonLoading>
            </div>
          </fieldset>
        )}
      </div>
    </form>
  );
}
