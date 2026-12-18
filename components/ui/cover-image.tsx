"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";
import { BloomLoader } from "./bloom-loader";
import { FadeImage } from "./fade-image";
import { PencilSquareIcon } from "@heroicons/react/24/outline";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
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
        <FadeImage
          src={!src || failed ? FALLBACK : src}
          alt={alt}
          width={width}
          height={height}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[color-mix(in_oklab,var(--color-paper)_82%,transparent)] p-4" role="status">
            <BloomLoader label={t("story.cover.updating")} className="flex-col text-center" />
          </div>
        )}
      </div>
      {onUpload && (
        <div>
          <label htmlFor={inputId} className="btn btn--sm" aria-busy={uploading || undefined}>
            {uploading ? (
              <ArrowPathIcon className="h-5 w-5 shrink-0 motion-safe:animate-spin" aria-hidden="true" />
            ) : (
              <PencilSquareIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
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
