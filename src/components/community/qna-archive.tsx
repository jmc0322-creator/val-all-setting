"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bookmark, Search, X } from "lucide-react";

import { communitySeeds } from "@/data/communitySeeds";
import { useStoredValue } from "@/hooks/use-stored-value";
import {
  getBookmarks,
  getHelpfulVotes,
  getUserPosts,
  removeUserPost,
  STORAGE_KEYS,
  toggleBookmark,
  toggleHelpful,
  type Bookmark as BookmarkEntry,
} from "@/lib/storage";
import { cn } from "@/lib/utils";
import { filterPosts, type QnaFilter } from "@/services/community";
import { QNA_CATEGORY_LABELS, type QnaCategory, type QnaPost } from "@/types";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AskQuestionDialog } from "./ask-question-dialog";
import { QnaItem } from "./qna-item";

const NO_POSTS: QnaPost[] = [];
const NO_IDS: string[] = [];
const NO_BOOKMARKS: BookmarkEntry[] = [];
const readQnaBookmarks = () => getBookmarks("qna");

const CATEGORIES: (QnaCategory | "all")[] = ["all", "frame", "gear", "aim", "beginner"];

export function QnaArchive() {
  const params = useSearchParams();
  const initialPost = params.get("post") ?? "";

  const userPosts = useStoredValue(STORAGE_KEYS.userPosts, getUserPosts, NO_POSTS);
  const votes = useStoredValue(STORAGE_KEYS.helpfulVotes, getHelpfulVotes, NO_IDS);
  const bookmarks = useStoredValue(STORAGE_KEYS.bookmarks, readQnaBookmarks, NO_BOOKMARKS);

  const [category, setCategory] = useState<NonNullable<QnaFilter["category"]>>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<NonNullable<QnaFilter["sort"]>>("popular");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [openId, setOpenId] = useState(initialPost);

  const voteSet = useMemo(() => new Set(votes), [votes]);
  const bookmarkSet = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);

  const allPosts = useMemo(
    () => [...userPosts, ...communitySeeds].map((p) => (voteSet.has(p.id) ? { ...p, helpful: p.helpful + 1 } : p)),
    [userPosts, voteSet]
  );

  const visible = useMemo(() => {
    const filtered = filterPosts(allPosts, { category, query, sort });
    return onlyBookmarked ? filtered.filter((p) => bookmarkSet.has(p.id)) : filtered;
  }, [allPosts, category, query, sort, onlyBookmarked, bookmarkSet]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: allPosts.length };
    for (const p of allPosts) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, [allPosts]);

  // Deep link (?post=id from the home TOP 5): scroll the opened post into view.
  useEffect(() => {
    if (!initialPost) return;
    const t = setTimeout(() => document.getElementById(initialPost)?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    return () => clearTimeout(t);
  }, [initialPost]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Q&A 검색"
            placeholder="키워드 검색 (예: 프레임 드랍, 감도, 무선)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11 pl-9"
          />
          {query && (
            <button
              type="button"
              aria-label="검색어 지우기"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <AskQuestionDialog
          onCreated={(post) => {
            setCategory("all");
            setQuery("");
            setOnlyBookmarked(false);
            setSort("latest");
            setOpenId(post.id);
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="카테고리" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                category === c
                  ? "border-silver/60 bg-surface-raised text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {c === "all" ? "전체" : QNA_CATEGORY_LABELS[c]}
              <span className="ml-1.5 font-mono text-xs text-muted-foreground">{counts[c] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={onlyBookmarked ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setOnlyBookmarked((v) => !v)}
            aria-pressed={onlyBookmarked}
          >
            <Bookmark className={cn(onlyBookmarked && "fill-primary text-primary")} />
            북마크
          </Button>
          <select
            aria-label="정렬"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="h-8 rounded-md border border-input bg-background px-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
          >
            <option value="popular">도움됨 순</option>
            <option value="latest">최신 순</option>
          </select>
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {visible.length}개의 질문
      </p>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed px-6 py-12 text-center">
          <p className="font-medium">조건에 맞는 질문이 없습니다.</p>
          <p className="mt-1 text-sm text-muted-foreground">다른 키워드로 검색하거나 직접 질문을 등록해 보세요.</p>
        </div>
      ) : (
        <Accordion
          type="single"
          collapsible
          value={openId}
          onValueChange={setOpenId}
          className="overflow-hidden rounded-xl border bg-card [&>*:last-child]:border-b-0"
        >
          {visible.map((post) => (
            <QnaItem
              key={post.id}
              post={post}
              voted={voteSet.has(post.id)}
              bookmarked={bookmarkSet.has(post.id)}
              onToggleHelpful={() => toggleHelpful(post.id)}
              onToggleBookmark={() => toggleBookmark("qna", post.id)}
              onDelete={post.isUserPost ? () => removeUserPost(post.id) : undefined}
            />
          ))}
        </Accordion>
      )}
    </div>
  );
}
