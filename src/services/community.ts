/**
 * Community Q&A service. Seeds come from `src/data`, user posts and votes
 * from LocalStorage. Replace the internals with Supabase queries later.
 */
import { communitySeeds } from "@/data/communitySeeds";
import { qnaPostSchema, type QnaPostFormValues } from "@/lib/schemas/community";
import { addUserPost, getHelpfulVotes, getUserPosts, toggleHelpful } from "@/lib/storage";
import type { QnaCategory, QnaPost } from "@/types";

export type QnaFilter = {
  category?: QnaCategory | "all";
  query?: string;
  sort?: "popular" | "latest";
};

/** Lowercase, strip whitespace so "프레임 드랍" matches "프레임드랍". */
const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, "");

export function matchesQuery(post: QnaPost, query: string): boolean {
  const terms = query.trim().split(/\s+/).filter(Boolean).map(normalize);
  if (terms.length === 0) return true;
  const haystack = normalize([post.title, post.question, post.answer, ...post.tags].join(" "));
  return terms.every((t) => haystack.includes(t));
}

/** Seeds + user posts with this browser's helpful votes applied. */
export function getAllPosts(): QnaPost[] {
  const votes = new Set(getHelpfulVotes());
  return [...getUserPosts(), ...communitySeeds].map((p) =>
    votes.has(p.id) ? { ...p, helpful: p.helpful + 1 } : p
  );
}

export function filterPosts(posts: QnaPost[], filter: QnaFilter = {}): QnaPost[] {
  const { category = "all", query = "", sort = "popular" } = filter;
  return posts
    .filter((p) => category === "all" || p.category === category)
    .filter((p) => matchesQuery(p, query))
    .sort((a, b) =>
      sort === "latest"
        ? b.createdAt.localeCompare(a.createdAt)
        : b.helpful - a.helpful || b.createdAt.localeCompare(a.createdAt)
    );
}

export const communityService = {
  async list(filter: QnaFilter = {}): Promise<QnaPost[]> {
    return filterPosts(getAllPosts(), filter);
  },

  async popular(limit = 5): Promise<QnaPost[]> {
    return filterPosts(getAllPosts(), { sort: "popular" }).slice(0, limit);
  },

  async get(id: string): Promise<QnaPost | undefined> {
    return getAllPosts().find((p) => p.id === id);
  },

  async create(values: QnaPostFormValues): Promise<QnaPost> {
    const input = qnaPostSchema.parse(values);
    return addUserPost({
      ...input,
      answer: "",
      helpful: 0,
      views: 0,
      solved: false,
    });
  },

  /** Returns whether this browser now counts as having voted. */
  async toggleHelpful(id: string): Promise<boolean> {
    return toggleHelpful(id);
  },

  hasVoted(id: string): boolean {
    return getHelpfulVotes().includes(id);
  },
};
