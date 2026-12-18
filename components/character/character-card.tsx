import { cn } from "@/lib/utils";
import { CoverImage } from "../ui/cover-image";
import { Character } from "@/interface";
import { NoPicture } from "./no-picture";
import { clip, langOf } from "@/lib/i18n/config";

/** A character: the portrait, the name, and the start of the description it was drawn from. */
export function CharacterCard({
  character,
  aspectRatio = "portrait",
  width,
  height,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  character: Character;
  aspectRatio?: "portrait" | "square";
  width: number;
  height: number;
}) {
  return (
    <div className={cn("card flex h-full flex-col gap-3 p-3 pb-5", className)} {...props}>
      {character.cover_url ? (
        <CoverImage src={character.cover_url} alt={character.name} width={width} height={height} aspectRatio={aspectRatio} />
      ) : (
        <NoPicture name={character.name} />
      )}
      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-xl leading-tight" lang={langOf(character.name)}>{character.name}</h3>
        <p className="text-sm text-ink-soft" lang={langOf(character.prompt)}>
          {clip(character.prompt, 100)}
        </p>
      </div>
    </div>
  );
}
