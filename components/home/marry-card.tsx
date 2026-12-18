"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { Mat } from "@/components/paper/mat";
import { useI18n } from "@/components/i18n/i18n-provider";

// Marry: a character made with MyCharacter.AI, shown two ways.
const PORTRAITS = [
  { id: "close-up", label: "home.marry.closeUp", src: "/img/demo1.png" },
  { id: "full-figure", label: "home.marry.fullFigure", src: "/img/demo2.png" },
] as const;

// Her description, cut into words; each one uncovers another strip of the picture.
const TILES = [
  { label: "home.marry.tile.1", tone: "" },
  { label: "home.marry.tile.2", tone: "tile--coral" },
  { label: "home.marry.tile.3", tone: "tile--mint" },
  { label: "home.marry.tile.4", tone: "tile--blue" },
] as const;

/** The scalloped edge of the die-cut sticker, as points on a 100 x 100 box. */
const SCALLOP = `polygon(${Array.from({ length: 96 }, (_, i) => {
  const a = (i / 96) * Math.PI * 2;
  const r = 47 + 3 * Math.cos(a * 16);
  return `${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`;
}).join(",")})`;

/** Tap the words of a description and the character is drawn, strip by strip. */
export function MarryCard({ styleCount }: { styleCount: number }) {
  const { t } = useI18n();
  const [view, setView] = useState<(typeof PORTRAITS)[number]["id"]>("close-up");
  // The picture starts finished, so it shows without scripts and at first paint.
  const [on, setOn] = useState<boolean[]>(() => TILES.map(() => true));
  const portrait = PORTRAITS.find((p) => p.id === view) ?? PORTRAITS[0];
  const count = on.filter(Boolean).length;
  const done = count === TILES.length;

  return (
    <figure className="rise relative mx-auto w-full max-w-[600px]" style={{ "--i": 3 } as React.CSSProperties}>
      <Mat color="var(--color-sugar)" seed={21} amp={12} className="p-3 sm:p-5">
        <div className="sheet">
          <div className="curl paper-stock flex flex-col gap-5 rounded-card p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-2 pr-24" role="group" aria-label={t("home.marry.show")}>
              {PORTRAITS.map((p) => (
                <button key={p.id} type="button" className="pill" aria-pressed={view === p.id} onClick={() => setView(p.id)}>
                  {t(p.label)}
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
              <div
                data-slot="hero"
                data-kind="product"
                data-alt="A character portrait generated with MyCharacter.AI"
                className="aspect-square w-full rounded-stock sm:aspect-auto sm:h-full"
              >
                <Image
                  key={portrait.src}
                  src={portrait.src}
                  alt={`Marry, ${t(portrait.label).toLowerCase()}`}
                  fill
                  priority
                  sizes="(min-width: 64rem) 280px, 90vw"
                  className="transition-[clip-path] duration-500 ease-out"
                  style={{ clipPath: `inset(0 0 ${100 - count * 25}% 0)` }}
                />
              </div>
              <Mat color="var(--color-tan)" seed={4} amp={7} className="flex flex-col justify-center p-4">
                <div className="flex flex-wrap gap-2.5" role="group" aria-label={t("home.marry.words")}>
                  {TILES.map((tile, i) => (
                    <button
                      key={tile.label}
                      type="button"
                      className={`tile !text-[length:1.375rem] ${tile.tone}`}
                      aria-pressed={on[i]}
                      onClick={() => setOn((all) => all.map((v, j) => (j === i ? !v : v)))}
                    >
                      {t(tile.label)}
                    </button>
                  ))}
                </div>
              </Mat>
            </div>
            <figcaption className="flex min-h-[46px] flex-wrap items-center justify-between gap-3 pr-10">
              <span aria-live="polite">{done ? t("home.marry.done") : t("home.marry.tap")}</span>
              <button type="button" className="btn btn--sm" disabled={count === 0} onClick={() => setOn(TILES.map(() => false))}>
                <ArrowPathIcon className="h-5 w-5" aria-hidden="true" />
                {t("home.marry.again")}
              </button>
            </figcaption>
          </div>
        </div>
      </Mat>
      {/* A die-cut sticker with a true fact: how many styles there are */}
      <p className="sheet absolute -right-1 -top-5 h-[112px] w-[112px] rotate-6 sm:-right-5 sm:-top-7 sm:h-[128px] sm:w-[128px]">
        <span className="absolute inset-0 bg-[var(--color-fringe)]" style={{ clipPath: SCALLOP }} aria-hidden="true" />
        <span
          className="grained absolute inset-[5px] flex flex-col items-center justify-center bg-coral text-center text-brand-ink"
          style={{ clipPath: SCALLOP }}
        >
          <span className="text-xl font-semibold leading-tight">{t("home.sticker", { count: styleCount })}</span>
          <span className="text-xs leading-tight">{t("home.sticker.sub")}</span>
        </span>
      </p>
    </figure>
  );
}
