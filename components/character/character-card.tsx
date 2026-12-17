import Image from "next/image";
import {
  ArrowUpIcon,
  BookmarkIcon,
  PlusCircledIcon,
} from "@radix-ui/react-icons";

import { cn } from "@/lib/utils";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { EyeIcon, ShareIcon } from "@heroicons/react/24/outline";
import { CoverImage } from "../ui/cover-image";
import { Character } from "@/interface";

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
    <div className={cn("space-y-3", className)} {...props}>
      <div className="overflow-hidden rounded-md">
        <CoverImage
          src={character.cover_url}
          alt={character.name}
          width={width}
          height={height}
          aspectRatio={aspectRatio}
        />
      </div>
      <div className="space-y-1 text-sm">
        <h3 className="font-medium leading-none">{character.name}</h3>
        <p className="text-xs text-muted-foreground">
          {character.prompt.length > 100 ? `${character.prompt.slice(0, 100)}…` : character.prompt}
        </p>
      </div>
    </div>
  );
}
