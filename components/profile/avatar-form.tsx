"use client";

import { useId, useState } from "react";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { FadeImage } from "@/components/ui/fade-image";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import type { Profile } from "@/interface";
import { apiFetch } from "@/lib/api/client";
import { useI18n } from "@/components/i18n/i18n-provider";

export default function AvatarForm({
  url,
  size,
  onUploaded,
}: {
  url: string | null;
  size: number;
  onUploaded: (profile: Profile) => void;
}) {
  const { t, errorText } = useI18n();
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const uploadAvatar: React.ChangeEventHandler<HTMLInputElement> = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      onUploaded(await apiFetch<Profile>("/me/avatar", { method: "POST", body: form }));
      toast({ title: t("profile.avatar.done") });
    } catch (err) {
      toast({
        variant: "destructive",
        title: t("profile.avatar.failed"),
        description: errorText(err),
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-6">
      {url ? (
        <div className="relative overflow-hidden rounded-card" style={{ height: size, width: size }}>
          <FadeImage width={size} height={size} src={url} alt={t("profile.avatar")} className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="grained rounded-card bg-sugar" style={{ height: size, width: size }} aria-hidden="true" />
      )}
      <div>
        <Label htmlFor={inputId} className="btn btn--sm" aria-busy={uploading || undefined}>
          {uploading && <ArrowPathIcon className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" />}
          {uploading ? t("profile.avatar.uploading") : t("profile.avatar.upload")}
        </Label>
        <input
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="visually-hidden"
          onChange={uploadAvatar}
          disabled={uploading}
        />
      </div>
    </div>
  );
}
