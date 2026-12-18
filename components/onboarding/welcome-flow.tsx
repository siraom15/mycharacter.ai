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
import AvatarForm from "@/components/profile/avatar-form";
import { StoryForm, type StoryFormValues } from "@/components/story/story-form";
import type { Profile, StoryDetail } from "@/interface";
import { ApiClientError, apiFetch, jsonBody, useApi, useRefreshStoryLists } from "@/lib/api/client";
import { safeNext } from "@/lib/auth/redirect";
import { Garden } from "@/components/paper/garden";
import { HowItWorks } from "./how-it-works";
import { useI18n } from "@/components/i18n/i18n-provider";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import type { MessageKey } from "@/lib/i18n/translate";

const STEPS = ["welcome.step.1", "welcome.step.2", "welcome.step.3"] as const;
const USERNAME_RE = /^[a-zA-Z0-9_.-]+$/;

function checkUsername(v: string): MessageKey | null {
  const value = v.trim();
  if (!value) return "profile.username.required";
  if (value.length < 3) return "profile.username.short";
  if (value.length > 40) return "profile.username.long";
  if (!USERNAME_RE.test(value)) return "profile.username.invalid";
  return null;
}

/** First visit: set up a profile, learn the three steps, then start a story or explore. */
export function WelcomeFlow() {
  const { t, rich, errorText } = useI18n();
  const usernameMessage = (v: string) => {
    const key = checkUsername(v);
    return key && t(key);
  };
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
        title: t("welcome.finish.failed"),
        description: errorText(err),
      });
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = usernameMessage(username);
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
        setUsernameError(t(err.code === "username_taken" ? "error.username_taken" : "profile.username.invalid"));
        document.getElementById("welcome-username")?.focus();
      } else {
        toast({
          variant: "destructive",
          title: t("profile.save.failed"),
          description: errorText(err),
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
        title: t("story.create.failed"),
        description: errorText(err),
      });
    }
  };

  if (isLoading || (!data && !error)) return <Loading type="form-page" label={t("profile.loading")} />;

  return (
    <div className="relative isolate min-h-dvh overflow-x-clip">
      <Garden className="-z-10 h-[240px]" seed={19} />
      <div className="mx-auto flex max-w-[1080px] flex-col gap-10 px-[var(--gutter)] pb-[280px] pt-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <span className="wordmark">MyCharacter.AI</span>
        <div className="flex items-center gap-3">
          <LanguageSwitch variant="button" />
          <Button variant="ghost" size="sm" onClick={() => finish(next)} disabled={leaving}>
            {t("welcome.skip")}
          </Button>
        </div>
      </header>

      <nav aria-label={t("welcome.steps")}>
        <ol className="flex flex-wrap gap-2">
          {STEPS.map((label, i) => (
            <li key={label}>
              <span
                className={
                  i === step
                    ? "inline-flex min-h-[42px] items-center rounded-[12px] bg-ink px-4 text-sm font-semibold text-paper"
                    : "inline-flex min-h-[42px] items-center rounded-[12px] bg-paper-3 px-4 text-sm font-semibold text-ink-2"
                }
                aria-current={i === step ? "step" : undefined}
              >
                <span className="num">{i + 1}.</span>&nbsp;{t(label)}
              </span>
            </li>
          ))}
        </ol>
      </nav>

      {step === 0 && (
        <section aria-labelledby="welcome-profile-head" className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 id="welcome-profile-head" className="text-display-s">
              {t("welcome.profile.title")}
            </h1>
            <p className="text-lead text-ink-2">{t("profile.body")}</p>
          </div>
          {error ? (
            <p role="alert">{errorText(error)}</p>
          ) : (
            <>
              <div className="sheet max-w-2xl">
              <div className="curl paper-stock flex flex-col gap-8 rounded-[28px] p-6 sm:p-10">
              <AvatarForm url={profile?.avatar_url ?? null} size={120} onUploaded={(p) => mutate({ data: p }, false)} />
              <form onSubmit={saveProfile} noValidate className="flex max-w-md flex-col gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="welcome-username">{t("profile.username")}</Label>
                  <Input
                    id="welcome-username"
                    name="username"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (usernameError && !checkUsername(e.target.value)) setUsernameError(null);
                    }}
                    onBlur={() => username && setUsernameError(usernameMessage(username))}
                    aria-invalid={usernameError ? true : undefined}
                    aria-describedby="welcome-username-note"
                  />
                  <p
                    id="welcome-username-note"
                    className={usernameError ? "text-sm text-[var(--color-error)]" : "text-sm text-ink-soft"}
                  >
                    {usernameError ?? t("profile.username.hint")}
                  </p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="welcome-fullname">
                    {t("profile.fullName")} <span className="font-medium text-ink-soft">{t("common.optional")}</span>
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
                    {t("welcome.profile.save")}
                  </ButtonLoading>
                </div>
              </form>
              </div>
              </div>
            </>
          )}
        </section>
      )}

      {step === 1 && (
        <section aria-labelledby="welcome-how-head" className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 id="welcome-how-head" className="text-display-s">
              {t("guide.title")}
            </h1>
            <p className="text-lead text-ink-2">{t("welcome.how.body")}</p>
          </div>
          <HowItWorks />
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setStep(0)}>
              {t("common.back")}
            </Button>
            <Button onClick={() => setStep(2)}>{t("common.continue")}</Button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section aria-labelledby="welcome-start-head" className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 id="welcome-start-head" className="text-display-s">
              {t("welcome.start.title")}
            </h1>
            <p className="text-lead text-ink-2">
              {t("welcome.start.body")}
            </p>
          </div>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <div className="card p-6 sm:p-10">
              <StoryForm submitLabel={t("welcome.start.create")} onSubmit={createFirstStory} />
            </div>
            <div className="grained flex flex-col items-start justify-center gap-4 rounded-[32px] bg-sugar p-6 sm:p-10">
              <h2 className="text-2xl">{t("welcome.look.title")}</h2>
              <p className="text-ink-2">{t("welcome.look.body")}</p>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => finish("/app/all-story")} disabled={leaving}>
                  {t("welcome.look.stories")}
                </Button>
                <Button variant="outline" onClick={() => finish("/app/characters")} disabled={leaving}>
                  {t("welcome.look.characters")}
                </Button>
              </div>
            </div>
          </div>
          <div>
            <Button variant="ghost" onClick={() => setStep(1)}>
              {t("common.back")}
            </Button>
          </div>
        </section>
      )}

      <p className="text-sm text-ink-soft">
        {rich("welcome.note", {
          profile: (
            <Link href="/app/profile" className="link" onClick={(e) => { e.preventDefault(); finish("/app/profile"); }}>
              {t("profile.title")}
            </Link>
          ),
        })}
      </p>
      </div>
    </div>
  );
}
