"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import useSWRInfinite from "swr/infinite";

import { Button } from "@/components/ui/button";
import { EmptyPlaceholder } from "@/components/ui/empty-placeholder";
import { Input } from "@/components/ui/input";
import { Loading } from "@/components/ui/loading";
import type { ApiSuccess, GalleryCharacter, StyleOption } from "@/interface";
import { ApiClientError, apiRequest, useApi } from "@/lib/api/client";
import { CharacterDetailDialog } from "./character-detail-dialog";

const PAGE = 24;

/** Characters from public stories, filtered by name and style; the filters live in the URL. */
export function CharacterGallery() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const style = params.get("style") ?? "";
  const [search, setSearch] = useState(q);
  const { data: stylesData } = useApi<StyleOption[]>("/characters/styles", { revalidateIfStale: false });
  const styles = stylesData?.data ?? [];

  const setParams = (next: { q?: string; style?: string }) => {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Search as you type, after a short pause.
  useEffect(() => {
    if (search === q) return;
    const t = setTimeout(() => setParams({ q: search.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const key = (index: number, prev: ApiSuccess<GalleryCharacter[]> | null) => {
    if (prev && prev.data.length < PAGE) return null;
    const sp = new URLSearchParams({ limit: String(PAGE), offset: String(index * PAGE) });
    if (q) sp.set("q", q);
    if (style) sp.set("style", style);
    return `/characters?${sp}`;
  };
  const { data, error, isLoading, isValidating, size, setSize, mutate } = useSWRInfinite<
    ApiSuccess<GalleryCharacter[]>,
    ApiClientError
  >(key, (path: string) => apiRequest<GalleryCharacter[]>(path), { revalidateOnFocus: false });

  const characters = data?.flatMap((p) => p.data) ?? [];
  const total = data?.[0]?.meta?.total ?? 0;
  const hasMore = characters.length < total;
  const loadingMore = isValidating && size > (data?.length ?? 0);
  const filtered = !!(q || style);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className="flex w-full max-w-sm items-center gap-2">
          <label htmlFor="character-gallery-search" className="visually-hidden">
            Search characters by name
          </label>
          <Input
            id="character-gallery-search"
            type="search"
            placeholder="Character Name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {styles.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by style">
            <button type="button" className="pill" aria-pressed={!style} onClick={() => setParams({ style: "" })}>
              All styles
            </button>
            {styles.map((s) => (
              <button
                key={s.id}
                type="button"
                className="pill"
                aria-pressed={style === s.id}
                title={s.description}
                onClick={() => setParams({ style: style === s.id ? "" : s.id })}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
        {!isLoading && !error && (
          <p className="text-sm text-ink-soft num" aria-live="polite">
            {total === 1 ? "1 character" : `${total.toLocaleString()} characters`}
          </p>
        )}
      </div>

      {error ? (
        <div className="paper-2 flex flex-col items-start gap-4 rounded-card p-10" role="alert">
          <p>{error.message}</p>
          <Button variant="outline" size="sm" onClick={() => mutate()}>
            Try again
          </Button>
        </div>
      ) : isLoading ? (
        <Loading type="card" />
      ) : characters.length === 0 ? (
        filtered ? (
          <EmptyPlaceholder
            title="No characters match"
            description="Try another name or style, or clear the filters."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setParams({ q: "", style: "" });
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyPlaceholder
            title="No public characters yet"
            description="Characters show up here when their story is public. Make one of yours public to share it."
            action={
              <Link href="/app/my-story" className="btn">
                Go to my stories
              </Link>
            }
          />
        )
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,200px),1fr))] gap-8">
            {characters.map((c, i) => (
              <div key={c.id} className="rise flex flex-col gap-1" style={{ "--i": i % PAGE > 12 ? 12 : i % PAGE } as React.CSSProperties}>
                <CharacterDetailDialog
                  character={c}
                  story={{ id: c.story.id, name: c.story.name, owner: c.owner.username }}
                />
                <Link href={`/app/story/${c.story.id}`} className="link px-1 text-sm">
                  {c.story.name}
                </Link>
              </div>
            ))}
          </div>
          {hasMore && (
            <div>
              <Button variant="outline" onClick={() => setSize(size + 1)} disabled={loadingMore} aria-busy={loadingMore || undefined}>
                {loadingMore ? "Loading…" : "Show more characters"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
