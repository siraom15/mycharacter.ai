"use client";

import { cn } from "@/lib/utils";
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
}

const FALLBACK = "/img/dummy.png";

export function CoverImage({ src, alt, width, height, aspectRatio = "portrait", onUpload }: CoverImageProps) {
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
    <div className="overflow-hidden rounded-md relative">
      <Image
        src={!src || failed ? FALLBACK : src}
        alt={alt}
        width={width}
        height={height}
        onError={() => setFailed(true)}
        className={cn(
          "object-cover transition-all hover:scale-105 w-full",
          aspectRatio === "portrait" ? "aspect-[3/4]" : "aspect-square",
        )}
      />
      {onUpload && (
        <div className="rounded-full mt-5">
          <label
            htmlFor={inputId}
            className={cn(
              uploading && "text-gray-500 animate-pulse",
              "cursor-pointer text-primary-foreground shadow h-9 px-4 py-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-gradient-to-r from-teal-400 to-yellow-400 hover:bg-gradient-to-tr",
            )}
          >
            <PencilSquareIcon className="h-5 w-5 mr-2" />
            {uploading ? "Updating image…" : "Update image"}
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            onChange={handleFile}
            disabled={uploading}
          />
        </div>
      )}
    </div>
  );
}
