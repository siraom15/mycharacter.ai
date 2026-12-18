"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BandWave } from "./band-wave";

// Marry: a character made with MyCharacter.AI, shown two ways.
const PORTRAITS = [
  { id: "close-up", label: "Close-up", src: "/img/demo1.png" },
  { id: "full-figure", label: "Full figure", src: "/img/demo2.png" },
] as const;

/** The hero: the head and its actions beside Marry's character card (the signature). */
export function Band() {
  const [view, setView] = useState<(typeof PORTRAITS)[number]["id"]>("close-up");
  const portrait = PORTRAITS.find((p) => p.id === view) ?? PORTRAITS[0];

  return (
    <section className="relative flex min-h-[calc(100dvh-var(--nav-height))] flex-col" aria-labelledby="hero-head">
      <div className="container grid flex-1 items-center gap-y-10 gap-x-24 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
        <div className="flex flex-col items-start gap-6">
          <h1 id="hero-head" className="rise text-display" style={{ "--i": 0 } as React.CSSProperties}>
            Create your imagine character with AI technology
          </h1>
          <p className="rise text-lead max-w-[46ch] text-ink-2" style={{ "--i": 1 } as React.CSSProperties}>
            You can create your own story and share it with other people. You can explore the character that has been
            created by other people.
          </p>
          <div className="rise mt-2 flex flex-wrap gap-3" style={{ "--i": 2 } as React.CSSProperties}>
            <Link href="/app/all-story" className="btn btn--primary btn--lg">
              Get Started
            </Link>
            <Link href="/app/all-story" className="btn btn--lg">
              Explore Now
            </Link>
          </div>
        </div>

        {/* Marry's card on a sugar-paper mat */}
        <figure className="rise relative mx-auto w-full max-w-[440px] lg:mx-0" style={{ "--i": 4 } as React.CSSProperties}>
          <div aria-hidden="true" className="sheet absolute inset-0 translate-x-4 translate-y-4">
            <div className="h-full w-full rounded-card bg-sugar [background-image:var(--grain),var(--fibre)]" />
          </div>
          <div className="sheet relative">
            <div className="paper-stock flex flex-col gap-4 rounded-card p-5">
              <div
                data-slot="hero"
                data-kind="product"
                data-alt="A character portrait generated with MyCharacter.AI"
                className="aspect-square w-full rounded-stock"
              >
                <Image
                  className="tear-in"
                  key={portrait.src}
                  src={portrait.src}
                  alt={`Marry, ${portrait.label.toLowerCase()}`}
                  fill
                  priority
                  sizes="(min-width: 64rem) 400px, 90vw"
                />
              </div>
              <figcaption className="flex flex-col gap-2">
                <span className="text-title font-semibold leading-tight">Marry</span>
                <span className="text-ink-2">A little girl, red hood blonde hair innocent looking short girl</span>
              </figcaption>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Show Marry as">
                {PORTRAITS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="pill min-h-[44px]"
                    aria-pressed={view === p.id}
                    onClick={() => setView(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </figure>
      </div>
      <BandWave />
    </section>
  );
}
