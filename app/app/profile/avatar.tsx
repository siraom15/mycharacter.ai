"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import type { Profile } from "@/interface";
import { apiFetch } from "@/lib/api/client";

export default function AvatarForm({
  url,
  size,
  onUploaded,
}: {
  url: string | null;
  size: number;
  onUploaded: (profile: Profile) => void;
}) {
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
      toast({ title: "Avatar updated" });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't upload your avatar",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-6">
      {url ? (
        <Image
          width={size}
          height={size}
          src={url}
          alt="Your avatar"
          className="rounded-pill object-cover"
          style={{ height: size, width: size }}
        />
      ) : (
        <div className="paper-2 rounded-pill" style={{ height: size, width: size }} aria-hidden="true" />
      )}
      <div>
        <Label htmlFor={inputId} className="btn btn--sm" aria-busy={uploading || undefined}>
          {uploading ? "Uploading…" : "Upload avatar"}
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
