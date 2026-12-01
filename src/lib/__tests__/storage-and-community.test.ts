import { beforeEach, describe, expect, it } from "vitest";

import { aimDiagnosisSchema, qnaPostSchema } from "@/lib/schemas";

// Minimal browser stubs so storage.ts runs under Node.
class MemoryStorage {
  private m = new Map<string, string>();
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  clear() {
    this.m.clear();
  }
}
const g = globalThis as unknown as Record<string, unknown>;
g.window = Object.assign(new EventTarget(), { localStorage: new MemoryStorage() });

const storage = await import("@/lib/storage");
const { communityService, filterPosts, getAllPosts } = await import("@/services/community");

beforeEach(() => {
  (g.window as { localStorage: MemoryStorage }).localStorage.clear();
});

describe("storage", () => {
  it("records and trims history", () => {
    for (let i = 0; i < 35; i++) storage.addHistory("pc", `run ${i}`, { i });
    const h = storage.getHistory();
    expect(h).toHaveLength(30);
    expect(h[0].title).toBe("run 34");
  });

  it("toggles bookmarks and checklist items", () => {
    expect(storage.toggleBookmark("qna", "seed-01")).toBe(true);
    expect(storage.isBookmarked("qna", "seed-01")).toBe(true);
    expect(storage.toggleBookmark("qna", "seed-01")).toBe(false);
    storage.setChecklistItem("monitor-hz", true);
    expect(storage.getChecklist()).toEqual({ "monitor-hz": true });
  });
});

describe("community service", () => {
  it("filters by category and whitespace-insensitive keyword", () => {
    const posts = filterPosts(getAllPosts(), { category: "frame", query: "교전 프레임" });
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((p) => p.category === "frame")).toBe(true);
    expect(filterPosts(getAllPosts(), { query: "듀얼 채널" }).length).toBeGreaterThan(0);
  });

  it("adds a user post on top and counts one helpful vote per browser", async () => {
    const post = await communityService.create({ category: "gear", title: "패드 추천 부탁드려요", question: "컨트롤 패드 중에 추천해 주세요!" });
    const latest = await communityService.list({ sort: "latest" });
    expect(latest[0].id).toBe(post.id);

    const before = (await communityService.get("seed-01"))!.helpful;
    await communityService.toggleHelpful("seed-01");
    expect((await communityService.get("seed-01"))!.helpful).toBe(before + 1);
    await communityService.toggleHelpful("seed-01");
    expect((await communityService.get("seed-01"))!.helpful).toBe(before);
  });
});

describe("schemas", () => {
  it("rejects a too-short post title with a Korean message", () => {
    const r = qnaPostSchema.safeParse({ category: "aim", title: "질문", question: "충분히 긴 질문 내용입니다." });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toContain("5자");
  });

  it("requires DPI and sensitivity together", () => {
    const r = aimDiagnosisSchema.safeParse({
      rank: "gold",
      weapon: "vandal",
      primaryWeakness: "spray-control",
      minutes: 5,
      tendency: "unsure",
      currentDpi: 800,
    });
    expect(r.success).toBe(false);
  });
});
