"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ButtonLoading } from "@/components/ui/button-loading";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import type { Profile } from "@/interface";
import { apiFetch, jsonBody, useApi } from "@/lib/api/client";
import AvatarForm from "./avatar-form";
import { useI18n } from "@/components/i18n/i18n-provider";

export default function AccountForm() {
  const { t, errorText } = useI18n();
  const { data, error, isLoading, mutate } = useApi<Profile>("/me/profile");
  const profile = data?.data;
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [website, setWebsite] = useState("");
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!profile) return;
    setFullname(profile.full_name ?? "");
    setUsername(profile.username ?? "");
    setWebsite(profile.website ?? "");
  }, [profile]);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await apiFetch<Profile>("/me/profile", {
        method: "PATCH",
        body: jsonBody({
          full_name: fullname.trim() || null,
          ...(username.trim() ? { username: username.trim() } : {}),
          website: website.trim() || null,
        }),
      });
      mutate({ data: updated }, false);
      toast({ title: t("profile.saved") });
    } catch (err) {
      toast({
        variant: "destructive",
        title: t("profile.save.failed"),
        description: errorText(err),
      });
    } finally {
      setSaving(false);
    }
  };

  // No data and no error yet is still loading, never an error.
  if (isLoading || (!data && !error)) return <Loading type="form" label={t("profile.loading")} />;
  if (error || !profile) {
    return (
      <div className="card flex flex-col items-start gap-4 rounded-card p-10" role="alert">
        <p>{error ? errorText(error) : t("profile.load.failed")}</p>
        <Button size="sm" variant="outline" onClick={() => mutate()}>
          {t("common.tryAgain")}
        </Button>
      </div>
    );
  }

  return (
    <div className="card max-w-3xl p-6 sm:p-10">
      <AvatarForm url={profile.avatar_url} size={150} onUploaded={(p) => mutate({ data: p }, false)} />
      <Separator className="my-10" />
      <div className="flex max-w-md flex-col gap-6">
        <div className="grid w-full gap-2">
          <Label htmlFor="email">{t("profile.email")}</Label>
          <Input type="email" id="email" value={profile.email ?? ""} disabled />
        </div>
        <div className="grid w-full gap-2">
          <Label htmlFor="fullname">{t("profile.fullName")}</Label>
          <Input id="fullname" type="text" value={fullname} onChange={(e) => setFullname(e.target.value)} />
        </div>
        <div className="grid w-full gap-2">
          <Label htmlFor="username">{t("profile.username")}</Label>
          <Input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="grid w-full gap-2">
          <Label htmlFor="website">{t("profile.website")}</Label>
          <Input
            id="website"
            type="url"
            placeholder="https://example.com"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <div className="grid w-full gap-2">
          <ButtonLoading onClick={save} isLoading={saving}>
            {t("profile.save")}
          </ButtonLoading>
        </div>
      </div>
    </div>
  );
}
