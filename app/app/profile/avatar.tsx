"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import type { Profile } from "@/interface";
import { apiFetch } from "@/lib/api/client";
import { cn } from "@/lib/utils";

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
    <div className="flex items-center gap-4">
      {url ? (
        <Image
          width={size}
          height={size}
          src={url}
          alt="Your avatar"
          className="rounded-full object-cover"
          style={{ height: size, width: size }}
        />
      ) : (
        <div className="rounded-full bg-muted" style={{ height: size, width: size }} />
      )}
      <div>
        <Label htmlFor={inputId} className={cn("cursor-pointer underline", uploading && "text-gray-500 animate-pulse")}>
          {uploading ? "Uploading…" : "Upload avatar"}
        </Label>
        <input
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="sr-only"
          onChange={uploadAvatar}
          disabled={uploading}
        />
      </div>
    </div>
  );
}
