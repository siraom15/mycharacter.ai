"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "./skeleton";

/** A picture that shows a pulsing sheet until it arrives, then fades in. Needs a positioned parent. */
export function FadeImage(props: ImageProps) {
  // A new address is a new picture, so it starts over.
  return <Fading key={String(props.src)} {...props} />;
}

function Fading({ className, onLoad, onError, alt, ...props }: ImageProps) {
  const [ready, setReady] = useState(false);
  return (
    <>
      {!ready && <Skeleton className="absolute inset-0 !rounded-none" aria-hidden="true" />}
      <Image
        {...props}
        alt={alt}
        className={cn("transition-opacity duration-300", ready ? "opacity-100" : "opacity-0", className)}
        onLoad={(e) => {
          setReady(true);
          onLoad?.(e);
        }}
        onError={(e) => {
          setReady(true);
          onError?.(e);
        }}
      />
    </>
  );
}
