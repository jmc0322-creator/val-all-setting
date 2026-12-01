/**
 * LocalStorage persistence for GAMER.OS.
 *
 * - SSR-safe: every read returns the fallback on the server.
 * - Versioned, namespaced keys so a future schema change can migrate cleanly.
 * - Emits a same-tab event on write so `useStoredValue` subscribers update.
 *
 * When accounts arrive (Supabase), the services layer swaps these calls for
 * remote ones; components should go through `src/services`, not this file.
 */
import type { QnaPost } from "@/types";

const PREFIX = "gameros:v1:";
export const STORAGE_EVENT = "gameros:storage";

export const STORAGE_KEYS = {
  history: "history",
  bookmarks: "bookmarks",
  checklist: "onboarding-checklist",
  userPosts: "community-posts",
  helpfulVotes: "community-helpful",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

const isBrowser = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export function readJSON<T>(key: StorageKey, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON<T>(key: StorageKey, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: { key } }));
  } catch {
    // Quota exceeded or storage disabled (private mode). Fail silently:
    // persistence is a convenience, never required for the app to work.
  }
}

export function removeKey(key: StorageKey): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(PREFIX + key);
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: { key } }));
  } catch {
    /* ignore */
  }
}

/** Full storage key, for matching native `storage` events from other tabs. */
export const fullKey = (key: StorageKey) => PREFIX + key;

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/* ------------------------------------------------------------------ */
/* Diagnosis history                                                   */
/* ------------------------------------------------------------------ */

export type DiagnosisKind = "pc" | "aim" | "onboarding";

export type HistoryEntry<TInput = unknown> = {
  id: string;
  kind: DiagnosisKind;
  /** One-line label for the history list, e.g. "CPU 병목 · 평균 280fps" */
  title: string;
  /** Original input, so the result can be regenerated. */
  input: TInput;
  createdAt: string;
};

const HISTORY_LIMIT = 30;

export function getHistory(kind?: DiagnosisKind): HistoryEntry[] {
  const all = readJSON<HistoryEntry[]>(STORAGE_KEYS.history, []);
  return kind ? all.filter((h) => h.kind === kind) : all;
}

export function addHistory<TInput>(kind: DiagnosisKind, title: string, input: TInput): HistoryEntry<TInput> {
  const entry: HistoryEntry<TInput> = { id: newId(), kind, title, input, createdAt: new Date().toISOString() };
  const next = [entry, ...getHistory()].slice(0, HISTORY_LIMIT);
  writeJSON(STORAGE_KEYS.history, next);
  return entry;
}

export function removeHistory(id: string) {
  writeJSON(STORAGE_KEYS.history, getHistory().filter((h) => h.id !== id));
}

export function clearHistory(kind?: DiagnosisKind) {
  writeJSON(STORAGE_KEYS.history, kind ? getHistory().filter((h) => h.kind !== kind) : []);
}

/* ------------------------------------------------------------------ */
/* Bookmarks (Q&A posts, gear items)                                   */
/* ------------------------------------------------------------------ */

export type BookmarkType = "qna" | "gear";
export type Bookmark = { type: BookmarkType; id: string; savedAt: string };

export function getBookmarks(type?: BookmarkType): Bookmark[] {
  const all = readJSON<Bookmark[]>(STORAGE_KEYS.bookmarks, []);
  return type ? all.filter((b) => b.type === type) : all;
}

export function isBookmarked(type: BookmarkType, id: string) {
  return getBookmarks().some((b) => b.type === type && b.id === id);
}

/** Returns the new bookmarked state. */
export function toggleBookmark(type: BookmarkType, id: string): boolean {
  const all = getBookmarks();
  const exists = all.some((b) => b.type === type && b.id === id);
  const next = exists
    ? all.filter((b) => !(b.type === type && b.id === id))
    : [{ type, id, savedAt: new Date().toISOString() }, ...all];
  writeJSON(STORAGE_KEYS.bookmarks, next);
  return !exists;
}

/* ------------------------------------------------------------------ */
/* Onboarding checklist                                                */
/* ------------------------------------------------------------------ */

export type ChecklistState = Record<string, boolean>;

export const getChecklist = () => readJSON<ChecklistState>(STORAGE_KEYS.checklist, {});

export function setChecklistItem(itemId: string, done: boolean) {
  writeJSON(STORAGE_KEYS.checklist, { ...getChecklist(), [itemId]: done });
}

export const resetChecklist = () => writeJSON(STORAGE_KEYS.checklist, {});

/* ------------------------------------------------------------------ */
/* Community: user posts & helpful votes                               */
/* ------------------------------------------------------------------ */

export const getUserPosts = () => readJSON<QnaPost[]>(STORAGE_KEYS.userPosts, []);

export function addUserPost(post: Omit<QnaPost, "id" | "createdAt" | "isUserPost">): QnaPost {
  const full: QnaPost = {
    ...post,
    id: `user-${newId()}`,
    createdAt: new Date().toISOString().slice(0, 10),
    isUserPost: true,
  };
  writeJSON(STORAGE_KEYS.userPosts, [full, ...getUserPosts()]);
  return full;
}

export function removeUserPost(id: string) {
  writeJSON(STORAGE_KEYS.userPosts, getUserPosts().filter((p) => p.id !== id));
}

/** Post ids this browser marked as helpful (one vote per post). */
export const getHelpfulVotes = () => readJSON<string[]>(STORAGE_KEYS.helpfulVotes, []);

/** Returns the new voted state. */
export function toggleHelpful(postId: string): boolean {
  const votes = getHelpfulVotes();
  const voted = votes.includes(postId);
  writeJSON(STORAGE_KEYS.helpfulVotes, voted ? votes.filter((v) => v !== postId) : [...votes, postId]);
  return !voted;
}
