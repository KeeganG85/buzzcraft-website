import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ArticleRecord } from "@/lib/studio";

vi.mock("@/lib/studio", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/studio")>();
  return { ...actual, studioSession: vi.fn(async () => ({ email: "studio@example.com" })) };
});

vi.mock("@/lib/studio-store", () => ({
  listArticles: vi.fn(),
  recordPublishedVersion: vi.fn(),
  saveArticle: vi.fn(),
  updateArticle: vi.fn(),
}));

import { POST } from "@/app/api/studio/articles/route";
import { listArticles, recordPublishedVersion, saveArticle } from "@/lib/studio-store";

function payload(intent: "save" | "publish", publish_date = "") {
  return {
    intent,
    id: "",
    slug: "a-valid-article",
    title: "A valid article",
    h1: "A valid article",
    excerpt: "A useful summary.",
    author: "Keegan Goocin",
    category: "Strategy",
    tags: "strategy",
    body: "A complete article body.",
    hero_image: "",
    hero_alt: "",
    publish_date,
    seo_title: "A valid article",
    meta_description: "A useful description.",
    canonical: "https://www.buzzcraft.co.za/insights/a-valid-article/",
    og_title: "A valid article",
    og_description: "A useful summary.",
    focus_phrase: "valid article",
    source_note: "Source: example notes, 29 November 2026. No measured claim.",
    claims_checked: true,
  };
}

async function post(body: ReturnType<typeof payload>) {
  return POST(new Request("https://www.buzzcraft.co.za/api/studio/articles/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }));
}

describe("studio article date handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listArticles).mockResolvedValue([]);
    vi.mocked(saveArticle).mockImplementation(async (article) => ({
      ...article,
      id: "saved-article-id",
    } as ArticleRecord));
    vi.mocked(recordPublishedVersion).mockImplementation(async (article) => article);
  });

  it("stores a blank draft publication date as null", async () => {
    const response = await post(payload("save"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(saveArticle).toHaveBeenCalledWith(expect.objectContaining({
      publish_date: null,
      status: "draft",
    }));
    expect(recordPublishedVersion).not.toHaveBeenCalled();
  });

  it("still supplies today's date when publishing without one", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-29T12:00:00.000Z"));

    try {
      const response = await post(payload("publish"));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.ok).toBe(true);
      expect(saveArticle).toHaveBeenCalledWith(expect.objectContaining({
        publish_date: "2026-11-29",
        status: "published",
      }));
      expect(recordPublishedVersion).toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});
