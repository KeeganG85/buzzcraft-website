import { beforeEach, describe, expect, it, vi } from "vitest";
import { Children, type ReactElement, type ReactNode } from "react";
import Image from "next/image";
import type { ArticleRecord } from "@/lib/studio";

vi.mock("@/content/insights", () => ({ getInsight: vi.fn(() => undefined) }));
vi.mock("@/lib/studio-store", () => ({ listPublishedArticles: vi.fn() }));

import InsightPage from "@/app/insights/[slug]/page";
import { listPublishedArticles } from "@/lib/studio-store";

const article: ArticleRecord = {
  id: "article-id",
  slug: "remote-article",
  title: "Remote article",
  h1: "Remote article heading",
  excerpt: "A short article excerpt.",
  author: "BuzzCraft",
  category: "AI search",
  tags: [],
  body: "First paragraph.\n\nSecond paragraph.",
  hero_image: "/brand/ai-search-visibility-south-africa.webp",
  hero_alt: "A bee mascot points to local map pins.",
  publish_date: null,
  seo_title: "Remote article",
  meta_description: "A short description.",
  canonical: "",
  og_title: "Remote article",
  og_description: "A short description.",
  focus_phrase: "",
  source_note: "",
  claims_checked: false,
  status: "published",
};

async function renderArticle(heroImage: string) {
  vi.mocked(listPublishedArticles).mockResolvedValue([
    { ...article, hero_image: heroImage },
  ]);
  return InsightPage({ params: Promise.resolve({ slug: article.slug }) });
}

describe("public remote article hero image", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders the hero and uses its alt text between the excerpt and body", async () => {
    const page = await renderArticle(article.hero_image);
    const children = Children.toArray((page as ReactElement<{ children: ReactNode }>).props.children) as ReactElement[];

    expect(children[1].type).toBe("p");
    expect(children[2].type).toBe("figure");
    expect(children[3].type).toBe("div");

    const image = (children[2].props as { children: ReactElement<{ src: string; alt: string }> }).children;
    expect(image.type).toBe(Image);
    expect(image.props.src).toBe(article.hero_image);
    expect(image.props.alt).toBe(article.hero_alt);
  });

  it("omits the hero when no image path is present", async () => {
    const page = await renderArticle("");
    const children = Children.toArray((page as ReactElement<{ children: ReactNode }>).props.children) as ReactElement[];

    expect(children.some((child) => child.type === "figure")).toBe(false);
    expect(children[2].type).toBe("div");
  });
});
