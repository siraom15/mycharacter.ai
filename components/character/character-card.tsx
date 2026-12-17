import { cn } from "@/lib/utils";
import { CoverImage } from "../ui/cover-image";
import { Character } from "@/interface";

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
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <CoverImage src={character.cover_url} alt={character.name} width={width} height={height} aspectRatio={aspectRatio} />
      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-lg leading-tight">{character.name}</h3>
        <p className="text-sm text-ink-soft">
          {character.prompt.length > 100 ? `${character.prompt.slice(0, 100)}…` : character.prompt}
        </p>
      </div>
    </div>
  );
}
