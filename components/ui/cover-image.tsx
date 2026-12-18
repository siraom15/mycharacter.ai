"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";
import { PencilSquareIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import { useId, useState } from "react";

interface CoverImageProps {
  /** URL from the API (signed storage URL or a bundled /img path). */
  src: string | null;
  alt: string;
  width: number;
  height: number;
  aspectRatio?: "portrait" | "square";
  /** When given, shows an "Update image" control that passes the chosen file here. */
  onUpload?: (file: File) => Promise<void>;
  className?: string;
}

const FALLBACK = "/img/dummy.png";

/** A picture on card stock: rounded, still on hover (the card around it gives the feedback). */
export function CoverImage({ src, alt, width, height, aspectRatio = "portrait", onUpload, className }: CoverImageProps) {
  const { t } = useI18n();
  const inputId = useId();
  const [failed, setFailed] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onUpload) return;
    setUploading(true);
    try {
      await onUpload(file);
      setFailed(false);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div
        className={cn(
          "paper-2 relative overflow-hidden rounded-stock",
          aspectRatio === "portrait" ? "aspect-[3/4]" : "aspect-square",
        )}
      >
        <Image
          src={!src || failed ? FALLBACK : src}
          alt={alt}
          width={width}
          height={height}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
      {onUpload && (
        <div>
          <label htmlFor={inputId} className="btn btn--sm" aria-busy={uploading || undefined}>
            <PencilSquareIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            {uploading ? t("story.cover.updating") : t("story.cover.update")}
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="visually-hidden"
            onChange={handleFile}
            disabled={uploading}
          />
        </div>
      )}
    </div>
  );
}
