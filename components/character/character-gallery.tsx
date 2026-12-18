"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import useSWRInfinite from "swr/infinite";

import { Button } from "@/components/ui/button";
import { EmptyPlaceholder } from "@/components/ui/empty-placeholder";
import { Input } from "@/components/ui/input";
import { BloomLoader } from "@/components/ui/bloom-loader";
import { Loading } from "@/components/ui/loading";
import { PillSkeletons } from "./style-picker";
import type { ApiSuccess, GalleryCharacter, StyleOption } from "@/interface";
import { ApiClientError, apiRequest, useApi } from "@/lib/api/client";
import { CharacterDetailDialog } from "./character-detail-dialog";
import { useI18n } from "@/components/i18n/i18n-provider";
import { langOf } from "@/lib/i18n/config";
import { usePath } from "@/lib/i18n/use-path";

const PAGE = 24;

/** Characters from public stories, filtered by name and style; the filters live in the URL. */
export function CharacterGallery() {
  const router = useRouter();
  const pathname = usePath();
  const { t, number, errorText, styleLabel, styleHint } = useI18n();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const style = params.get("style") ?? "";
  const [search, setSearch] = useState(q);
  const { data: stylesData, error: stylesError } = useApi<StyleOption[]>("/characters/styles", { revalidateIfStale: false });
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
  const { data, error, isValidating, size, setSize, mutate } = useSWRInfinite<
    ApiSuccess<GalleryCharacter[]>,
    ApiClientError
  >(key, (path: string) => apiRequest<GalleryCharacter[]>(path), { revalidateOnFocus: false });

  // No data and no error yet is still loading, never an empty gallery.
  const isLoading = !data && !error;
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
            {t("character.search")}
          </label>
          <Input
            id="character-gallery-search"
            type="search"
            placeholder={t("character.name")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {styles.length === 0 && !stylesError && <PillSkeletons count={7} />}
        {styles.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("character.gallery.filter")}>
            <button type="button" className="pill" aria-pressed={!style} onClick={() => setParams({ style: "" })}>
              {t("character.gallery.allStyles")}
            </button>
            {styles.map((s) => (
              <button
                key={s.id}
                type="button"
                className="pill"
                aria-pressed={style === s.id}
                title={styleHint(s.id)}
                onClick={() => setParams({ style: style === s.id ? "" : s.id })}
              >
                {styleLabel(s.id)}
              </button>
            ))}
          </div>
        )}
        {!isLoading && !error && (
          <p className="text-sm text-ink-soft num" aria-live="polite">
            {t("character.gallery.count", { n: total === 1 ? 1 : number(total) })}
          </p>
        )}
      </div>

      {error ? (
        <div className="card flex flex-col items-start gap-4 rounded-card p-10" role="alert">
          <p>{errorText(error)}</p>
          <Button variant="outline" size="sm" onClick={() => mutate()}>
            {t("common.tryAgain")}
          </Button>
        </div>
      ) : isLoading ? (
        <Loading type="cards" label={t("character.loading")} />
      ) : characters.length === 0 ? (
        filtered ? (
          <EmptyPlaceholder
            title={t("character.gallery.noMatch")}
            description={t("character.gallery.noMatch.body")}
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setParams({ q: "", style: "" });
                }}
              >
                {t("character.gallery.clear")}
              </Button>
            }
          />
        ) : (
          <EmptyPlaceholder
            title={t("character.gallery.empty")}
            description={t("character.gallery.empty.body")}
            action={
              <Link href="/app/my-story" className="btn">
                {t("character.gallery.myStories")}
              </Link>
            }
          />
        )
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-6">
            {characters.map((c, i) => (
              <div key={c.id} className="rise flex flex-col gap-2" style={{ "--i": i % PAGE > 12 ? 12 : i % PAGE } as React.CSSProperties}>
                <CharacterDetailDialog
                  character={c}
                  story={{ id: c.story.id, name: c.story.name, owner: c.owner.username }}
                />
                <Link href={`/app/story/${c.story.id}`} className="link px-4 text-sm" lang={langOf(c.story.name)}>
                  {c.story.name}
                </Link>
              </div>
            ))}
          </div>
          {hasMore && (
            <div role="status" className="min-h-[60px]">
              {loadingMore ? (
                <BloomLoader label={t("character.loading")} />
              ) : (
                <Button variant="outline" onClick={() => setSize(size + 1)}>
                  {t("character.gallery.more")}
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
