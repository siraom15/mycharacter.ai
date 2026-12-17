import { ArrowUpIcon, BookmarkIcon } from "@radix-ui/react-icons";

import { cn } from "@/lib/utils";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { EyeIcon, ShareIcon } from "@heroicons/react/24/outline";
import { Story } from "@/interface";
import { CoverImage } from "../ui/cover-image";

interface StoryCardProps extends React.HTMLAttributes<HTMLDivElement> {
  story: Story;
  aspectRatio?: "portrait" | "square";
  width: number;
  height: number;
}

/** A story as a cover with its title, views and author. */
export function StoryCard({ story, aspectRatio = "portrait", width, height, className, ...props }: StoryCardProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <ContextMenu>
        <ContextMenuTrigger>
          <CoverImage src={story.cover_url} alt={story.name} width={width} height={height} aspectRatio={aspectRatio} />
        </ContextMenuTrigger>
        <ContextMenuContent className="w-44">
          <ContextMenuItem>
            <EyeIcon className="mr-2 h-4 w-4" aria-hidden="true" />
            View
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem>
            <BookmarkIcon className="mr-2 h-4 w-4" aria-hidden="true" />
            Save
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem>
            <ArrowUpIcon className="mr-2 h-4 w-4" aria-hidden="true" />
            Upvote
          </ContextMenuItem>
          <ContextMenuItem>
            <ShareIcon className="mr-2 h-4 w-4" aria-hidden="true" />
            Share
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-lg leading-tight">{story.name}</h3>
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <span>{story.owner.username ?? "Unknown author"}</span>
          <span className="flex items-center gap-1 num">
            <EyeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {story.views.toLocaleString()}
          </span>
        </p>
      </div>
    </div>
  );
}
