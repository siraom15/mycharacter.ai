"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SpeakerWaveIcon, StopIcon } from "@heroicons/react/24/outline";
import { useToast } from "@/components/ui/use-toast";
import { useI18n } from "@/components/i18n/i18n-provider";
import { speechLang, speechPieces } from "@/lib/speech";
import { cn } from "@/lib/utils";

/** Reads a text aloud in Thai or English with the device's own voice; press again to stop. */
export function ListenButton({ text, className }: { text: string; className?: string }) {
  const { t } = useI18n();
  const { toast } = useToast();
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  // The pieces being read. Kept here because Chrome drops a reading nothing points to.
  const current = useRef<SpeechSynthesisUtterance[]>([]);

  const stop = useCallback(() => {
    if (current.current.length === 0) return;
    current.current = [];
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setSupported(true);
    // Some browsers only load their voices after the first time they are asked for.
    window.speechSynthesis.getVoices();
    return stop;
  }, [stop]);

  // What is being read has changed, so the reading no longer matches it.
  useEffect(() => stop, [text, stop]);

  const play = () => {
    const lang = speechLang(text);
    const code = lang.slice(0, 2);
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((v) => v.lang.replace("_", "-") === lang) ?? voices.find((v) => v.lang.toLowerCase().startsWith(code));
    // An empty list means the browser won't say what it has, so let it try.
    if (voices.length > 0 && !voice) {
      toast({
        variant: "destructive",
        title: t(code === "th" ? "listen.noThai" : "listen.noEnglish"),
        description: t("listen.noVoice.body"),
      });
      return;
    }

    window.speechSynthesis.cancel();
    const pieces = speechPieces(text).map((piece) => {
      const u = new SpeechSynthesisUtterance(piece);
      u.lang = lang;
      if (voice) u.voice = voice;
      return u;
    });
    current.current = pieces;
    const done = () => {
      if (current.current !== pieces) return;
      current.current = [];
      setSpeaking(false);
    };
    pieces.forEach((u, i) => {
      if (i === pieces.length - 1) u.onend = done;
      u.onerror = (e) => {
        const ours = current.current === pieces;
        done();
        // "interrupted" and "canceled" only mean something else started or it was stopped.
        if (ours && e.error !== "interrupted" && e.error !== "canceled") {
          toast({ variant: "destructive", title: t("listen.failed"), description: t("common.tryAgainSentence") });
        }
      };
      window.speechSynthesis.speak(u);
    });
    setSpeaking(true);
  };

  if (!supported) return null;
  const Icon = speaking ? StopIcon : SpeakerWaveIcon;
  return (
    <button
      type="button"
      className={cn("btn btn--sm", className)}
      onClick={speaking ? stop : play}
      disabled={!speaking && !text.trim()}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      {speaking ? t("listen.stop") : t("listen.play")}
    </button>
  );
}
