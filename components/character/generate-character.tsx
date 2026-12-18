"use client";

import { Mat } from "@/components/paper/mat";
import { CharacterComposer } from "./character-composer";

/** Quick Generate: the composer on its own page, saving into any of your stories or a new one. */
export function GenerateCharacter() {
  return (
    <Mat color="var(--color-sugar)" seed={52} amp={12} className="p-3 sm:p-6">
      <div className="sheet">
        <div className="curl paper-stock rounded-[28px] p-5 pb-14 sm:p-10 sm:pb-14">
          <CharacterComposer layout="page" />
        </div>
      </div>
    </Mat>
  );
}
