"use client";

import { CharacterComposer } from "./character-composer";

/** Quick Generate: the composer on its own page, saving into any of your stories or a new one. */
export function GenerateCharacter() {
  return (
    <div className="paper-stock rounded-card p-6 shadow-[var(--shadow-card)] sm:p-10">
      <CharacterComposer layout="page" />
    </div>
  );
}
