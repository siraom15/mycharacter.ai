"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MicrophoneIcon, StopIcon } from "@heroicons/react/24/outline";
import { useToast } from "@/components/ui/use-toast";
import { useI18n } from "@/components/i18n/i18n-provider";
import { langOf, type Lang } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { MessageKey } from "@/lib/i18n/translate";

// The browser's speech recognition; TypeScript has no types for it.
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const SPOKEN: Record<Lang, { code: string; short: string; name: string }> = {
  th: { code: "th-TH", short: "ไทย", name: "ไทย" },
  en: { code: "en-US", short: "EN", name: "English" },
};

const ERRORS: Record<string, MessageKey> = {
  "not-allowed": "dictate.blocked",
  "service-not-allowed": "dictate.blocked",
  "audio-capture": "dictate.noMicrophone",
  "no-speech": "dictate.noSpeech",
  network: "dictate.network",
};

// The language chosen and the button listening are shared by every field on the page.
let pickedLang: Lang | null = null;
const pickers = new Set<(lang: Lang) => void>();
let stopOther: (() => void) | null = null;

interface DictateButtonProps {
  /** The field's label, for people who can't see which field the button belongs to. */
  field: string;
  /** What is written already; speech is added after it. */
  value: string;
  onText: (text: string) => void;
  onListening?: (listening: boolean) => void;
  maxLength: number;
  /** One line: shown as an icon, and without the full stop some browsers add. */
  singleLine?: boolean;
  disabled?: boolean;
}

/** Writes what you say into a field, in Thai or English. Hidden where the browser can't do it. */
export function DictateButton({ field, value, onText, onListening, maxLength, singleLine, disabled }: DictateButtonProps) {
  const { t, lang: pageLang } = useI18n();
  const { toast } = useToast();
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [picked, setPicked] = useState<Lang | null>(pickedLang);
  const current = useRef<Recognition | null>(null);
  // Speak the language already written, else the page's, unless one was picked.
  const spoken: Lang = picked ?? (value.trim() ? langOf(value) ?? "en" : pageLang);
  const other: Lang = spoken === "th" ? "en" : "th";

  const setOn = useCallback(
    (on: boolean) => {
      setListening(on);
      onListening?.(on);
    },
    [onListening],
  );

  /** Stop at once and ignore anything still on its way. */
  const abort = useCallback(() => {
    const r = current.current;
    if (!r) return;
    current.current = null;
    r.onresult = r.onerror = r.onend = null;
    r.abort();
    setOn(false);
  }, [setOn]);

  useEffect(() => {
    const w = window as RecognitionWindow;
    setSupported(!!(w.SpeechRecognition ?? w.webkitSpeechRecognition));
    return () => {
      const r = current.current;
      if (!r) return;
      current.current = null;
      r.onresult = r.onerror = r.onend = null;
      r.abort();
    };
  }, []);

  useEffect(() => {
    pickers.add(setPicked);
    return () => void pickers.delete(setPicked);
  }, []);
  const pick = (lang: Lang) => {
    pickedLang = lang;
    pickers.forEach((set) => set(lang));
  };

  // Drawing or saving has begun: late words must not change what was sent.
  useEffect(() => {
    if (disabled) abort();
  }, [disabled, abort]);

  const start = () => {
    const w = window as RecognitionWindow;
    const Engine = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Engine) return;
    // The microphone can only listen for one field at a time.
    stopOther?.();
    stopOther = abort;
    const before = value.trim() ? `${value.trim()} ` : "";
    const r = new Engine();
    r.lang = SPOKEN[spoken].code;
    r.interimResults = true;
    // Chrome on Android repeats earlier words when listening on and on, so it stops at a pause.
    r.continuous = !/Android/i.test(navigator.userAgent);
    r.onresult = (e) => {
      const said = Array.from(e.results, (result) => result[0].transcript.trim()).filter(Boolean).join(" ");
      onText((before + (singleLine ? said.replace(/[.。]+$/, "") : said)).slice(0, maxLength));
    };
    r.onerror = (e) => {
      if (e.error === "aborted") return;
      toast({
        variant: "destructive",
        title: t("dictate.failed"),
        description: t(ERRORS[e.error] ?? "common.tryAgainSentence"),
      });
    };
    r.onend = () => {
      if (current.current !== r) return;
      current.current = null;
      setOn(false);
    };
    current.current = r;
    try {
      r.start();
      setOn(true);
    } catch {
      current.current = null;
      toast({ variant: "destructive", title: t("dictate.failed"), description: t("common.tryAgainSentence") });
    }
  };

  if (!supported) return null;
  return (
    <div className="flex items-center gap-2">
      {!listening && (
        <button
          type="button"
          className="btn btn--quiet btn--sm"
          lang={spoken}
          disabled={disabled}
          aria-label={t("dictate.language", { current: SPOKEN[spoken].name, next: SPOKEN[other].name })}
          title={t("dictate.language", { current: SPOKEN[spoken].name, next: SPOKEN[other].name })}
          onClick={() => pick(other)}
        >
          {SPOKEN[spoken].short}
        </button>
      )}
      <button
        type="button"
        className={cn("btn btn--sm", listening && "btn--danger", singleLine && "btn--icon")}
        disabled={disabled}
        aria-label={t(listening ? "dictate.stop.field" : "dictate.start.field", { field })}
        title={t(listening ? "dictate.stop" : "dictate.start")}
        onClick={listening ? () => current.current?.stop() : start}
      >
        {listening ? (
          <StopIcon className="h-5 w-5 shrink-0 motion-safe:animate-pulse" aria-hidden="true" />
        ) : (
          <MicrophoneIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
        )}
        {!singleLine && t(listening ? "dictate.stop" : "dictate.start")}
      </button>
    </div>
  );
}
