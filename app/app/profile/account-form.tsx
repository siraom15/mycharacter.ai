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
import AvatarForm from "./avatar";

export default function AccountForm() {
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
      toast({ title: "Profile updated" });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't update your profile",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  // No data and no error yet is still loading, never an error.
  if (isLoading || (!data && !error)) return <Loading />;
  if (error || !profile) {
    return (
      <div className="paper-2 flex flex-col items-start gap-4 rounded-card p-10" role="alert">
        <p>{error?.message ?? "Couldn't load your profile."}</p>
        <Button size="sm" variant="outline" onClick={() => mutate()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <>
      <AvatarForm url={profile.avatar_url} size={150} onUploaded={(p) => mutate({ data: p }, false)} />
      <Separator className="my-10" />
      <div className="flex max-w-md flex-col gap-6">
        <div className="grid w-full gap-2">
          <Label htmlFor="email">Email</Label>
          <Input type="email" id="email" value={profile.email ?? ""} disabled />
        </div>
        <div className="grid w-full gap-2">
          <Label htmlFor="fullname">Full Name</Label>
          <Input id="fullname" type="text" value={fullname} onChange={(e) => setFullname(e.target.value)} />
        </div>
        <div className="grid w-full gap-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="grid w-full gap-2">
          <Label htmlFor="website">Website</Label>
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
            Save profile
          </ButtonLoading>
        </div>
      </div>
    </>
  );
}
