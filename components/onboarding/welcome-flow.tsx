"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ButtonLoading } from "@/components/ui/button-loading";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/use-toast";
import AvatarForm from "@/app/app/profile/avatar";
import { StoryForm, type StoryFormValues } from "@/components/story/story-form";
import type { Profile, StoryDetail } from "@/interface";
import { ApiClientError, apiFetch, jsonBody, useApi, useRefreshStoryLists } from "@/lib/api/client";
import { safeNext } from "@/lib/auth/redirect";
import { HowItWorks } from "./how-it-works";

const STEPS = ["Your profile", "How it works", "Get started"] as const;
const USERNAME_RE = /^[a-zA-Z0-9_.-]+$/;

function checkUsername(v: string): string | null {
  const value = v.trim();
  if (!value) return "Choose a username. Other people see it on your stories.";
  if (value.length < 3) return "Usernames need at least 3 characters.";
  if (value.length > 40) return "Keep it to 40 characters or fewer.";
  if (!USERNAME_RE.test(value)) return "Use letters, numbers, dots, dashes or underscores.";
  return null;
}

/** First visit: set up a profile, learn the three steps, then start a story or explore. */
export function WelcomeFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { toast } = useToast();
  const refreshLists = useRefreshStoryLists();
  const { data, error, isLoading, mutate } = useApi<Profile>("/me/profile");
  const profile = data?.data;

  const [step, setStep] = useState(0);
  const [username, setUsername] = useState("");
  const [fullname, setFullname] = useState("");
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setUsername((u) => u || profile.username || "");
    setFullname((f) => f || profile.full_name || "");
  }, [profile]);

  // Finishing or skipping both end the flow for good.
  const finish = async (to: string) => {
    setLeaving(true);
    try {
      await apiFetch<Profile>("/me/profile", { method: "PATCH", body: jsonBody({ onboarded: true }) });
      router.push(to);
      router.refresh();
    } catch (err) {
      setLeaving(false);
      toast({
        variant: "destructive",
        title: "Couldn't finish setting up",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = checkUsername(username);
    setUsernameError(found);
    if (found) {
      document.getElementById("welcome-username")?.focus();
      return;
    }
    setSaving(true);
    try {
      const updated = await apiFetch<Profile>("/me/profile", {
        method: "PATCH",
        body: jsonBody({ username: username.trim(), full_name: fullname.trim() || null }),
      });
      mutate({ data: updated }, false);
      setStep(1);
    } catch (err) {
      if (err instanceof ApiClientError && (err.code === "username_taken" || err.code === "validation_error")) {
        setUsernameError(err.code === "username_taken" ? err.message : "Check your username: " + err.message);
        document.getElementById("welcome-username")?.focus();
      } else {
        toast({
          variant: "destructive",
          title: "Couldn't save your profile",
          description: err instanceof Error ? err.message : "Please try again.",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const createFirstStory = async (values: StoryFormValues) => {
    try {
      const story = await apiFetch<StoryDetail>("/stories", { method: "POST", body: jsonBody(values) });
      refreshLists();
      await finish(`/app/story/${story.id}`);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't create the story",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  if (isLoading || (!data && !error)) return <Loading />;

  return (
    <div className="mx-auto flex max-w-[960px] flex-col gap-10 px-[var(--gutter)] py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <span className="wordmark">MyCharacter.AI</span>
        <Button variant="ghost" size="sm" onClick={() => finish(next)} disabled={leaving}>
          Skip for now
        </Button>
      </header>

      <nav aria-label="Setup steps">
        <ol className="flex flex-wrap gap-2">
          {STEPS.map((label, i) => (
            <li key={label}>
              <span
                className={
                  i === step
                    ? "inline-flex min-h-[36px] items-center rounded-pill bg-ink px-4 text-sm font-semibold text-paper"
                    : "inline-flex min-h-[36px] items-center rounded-pill bg-paper-3 px-4 text-sm font-semibold text-ink-2"
                }
                aria-current={i === step ? "step" : undefined}
              >
                <span className="num">{i + 1}.</span>&nbsp;{label}
              </span>
            </li>
          ))}
        </ol>
      </nav>

      {step === 0 && (
        <section aria-labelledby="welcome-profile-head" className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 id="welcome-profile-head" className="text-display-s">
              Welcome! Let&apos;s set up your profile
            </h1>
            <p className="text-lead text-ink-2">This is how others will see you on the site.</p>
          </div>
          {error ? (
            <p role="alert">{error.message}</p>
          ) : (
            <>
              <AvatarForm url={profile?.avatar_url ?? null} size={120} onUploaded={(p) => mutate({ data: p }, false)} />
              <form onSubmit={saveProfile} noValidate className="flex max-w-md flex-col gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="welcome-username">Username</Label>
                  <Input
                    id="welcome-username"
                    name="username"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (usernameError && !checkUsername(e.target.value)) setUsernameError(null);
                    }}
                    onBlur={() => username && setUsernameError(checkUsername(username))}
                    aria-invalid={usernameError ? true : undefined}
                    aria-describedby="welcome-username-note"
                  />
                  <p
                    id="welcome-username-note"
                    className={usernameError ? "text-sm text-[var(--color-error)]" : "text-sm text-ink-soft"}
                  >
                    {usernameError ?? "Shown on your stories. Letters, numbers, dots, dashes or underscores."}
                  </p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="welcome-fullname">
                    Full Name <span className="font-medium text-ink-soft">(optional)</span>
                  </Label>
                  <Input
                    id="welcome-fullname"
                    name="full_name"
                    autoComplete="name"
                    value={fullname}
                    onChange={(e) => setFullname(e.target.value)}
                  />
                </div>
                <div>
                  <ButtonLoading type="submit" isLoading={saving}>
                    Save and continue
                  </ButtonLoading>
                </div>
              </form>
            </>
          )}
        </section>
      )}

      {step === 1 && (
        <section aria-labelledby="welcome-how-head" className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 id="welcome-how-head" className="text-display-s">
              How it works
            </h1>
            <p className="text-lead text-ink-2">Stories hold your characters. Three steps and you&apos;re in.</p>
          </div>
          <HowItWorks />
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setStep(0)}>
              Back
            </Button>
            <Button onClick={() => setStep(2)}>Continue</Button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section aria-labelledby="welcome-start-head" className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 id="welcome-start-head" className="text-display-s">
              Start your first story
            </h1>
            <p className="text-lead text-ink-2">
              Name a story to hold your characters, or look around first.
            </p>
          </div>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <div className="paper-stock rounded-card p-6 shadow-[var(--shadow-card)] sm:p-10">
              <StoryForm submitLabel="Create my first story" onSubmit={createFirstStory} />
            </div>
            <div className="paper-2 flex flex-col items-start justify-center gap-4 rounded-card p-6 sm:p-10">
              <h2 className="text-2xl">Look around first</h2>
              <p className="text-ink-2">See what other people have made in public stories and the character gallery.</p>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => finish("/app/all-story")} disabled={leaving}>
                  Explore stories
                </Button>
                <Button variant="outline" onClick={() => finish("/app/characters")} disabled={leaving}>
                  Browse characters
                </Button>
              </div>
            </div>
          </div>
          <div>
            <Button variant="ghost" onClick={() => setStep(1)}>
              Back
            </Button>
          </div>
        </section>
      )}

      <p className="text-sm text-ink-soft">
        You can change your profile any time in{" "}
        <Link href="/app/profile" className="link" onClick={(e) => { e.preventDefault(); finish("/app/profile"); }}>
          Profile
        </Link>
        , and find these steps again under How it works.
      </p>
    </div>
  );
}
