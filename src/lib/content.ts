import {
  getLocalPostByBackendId,
  getLocalPostBySlug,
  localizePost,
  posts,
  type LocalizedPost,
} from "@/data/posts";
import {
  localizeProduct,
  products,
  type LocalizedProduct,
} from "@/data/products";
import type { Locale } from "@/i18n";
import { getArticleCategoryMap, excerptFromContent, getArticles, getCategories, getWorks, isDisplayableArticle, normalizeDate, prepareContent, resolveAssetUrl, sortByCreatedAtDesc } from "./mayekun";
import { getPostContent } from "./posts";

const coverFallbacks = [
  "/covers/cover-1.svg",
  "/covers/cover-2.svg",
  "/covers/cover-3.svg",
  "/covers/cover-4.svg",
  "/covers/cover-5.svg",
  "/covers/cover-6.svg",
];

const workPalette: [string, string][] = [
  ["#f4c56b", "#b56a2c"],
  ["#a9b8d8", "#3d4d75"],
  ["#b7c79a", "#55683c"],
  ["#89c7b4", "#2f6d62"],
  ["#e8a58f", "#9c4b3d"],
  ["#cdb4d8", "#644a75"],
];

function fallbackCover(id: number) {
  return coverFallbacks[Math.abs(id) % coverFallbacks.length];
}

function localDisplayPosts(locale: Locale): DisplayPost[] {
  return [...posts]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((post) => ({
      ...localizePost(post, locale),
      canonicalSlug: post.slug,
      translated: true,
    }));
}

export type DisplayPost = LocalizedPost & {
  canonicalSlug: string;
  translated: boolean;
};

export async function getDisplayPosts(locale: Locale): Promise<DisplayPost[]> {
  const [articles, categoryMap] = await Promise.all([
    getArticles(),
    getArticleCategoryMap(),
  ]);

  if (articles.length === 0) return localDisplayPosts(locale);

  const displayPosts: DisplayPost[] = [];

  for (const article of sortByCreatedAtDesc(articles)) {
    if (article.status === 0) continue;
    if (!isDisplayableArticle(article)) continue;

    const local = getLocalPostByBackendId(article.id);
    if (locale === "en" && !local) continue;

    const apiTitle = (article.title || "").trim();
    const category =
      article.categoryId != null
        ? categoryMap.get(article.categoryId) || ""
        : "";
    const title =
      (locale === "en" ? local?.title.en : apiTitle) ||
      local?.title[locale] ||
      apiTitle ||
      `Post ${article.id}`;
    const excerpt = (
      local?.excerpt[locale] ||
      (article.summary || "").trim() ||
      excerptFromContent(article.content || "")
    ).trim();
    const slug = local?.slug || String(article.id);

    displayPosts.push({
      slug,
      canonicalSlug: slug,
      backendId: article.id,
      translated: Boolean(local),
      title,
      excerpt,
      date: normalizeDate(article.createTime) || local?.date || "",
      cover:
        resolveAssetUrl(article.cover) ||
        local?.cover ||
        fallbackCover(article.id),
      tags: local?.tags[locale] ?? (category ? [category] : []),
    });
  }

  return displayPosts.length > 0 ? displayPosts : localDisplayPosts(locale);
}

export type PostPageData = {
  id: number;
  canonicalSlug: string;
  title: string;
  excerpt: string;
  date: string;
  cover: string;
  tags: string[];
  markdown: string;
  translated: boolean;
};

export async function getPostPageData(
  identifier: string,
  locale: Locale,
): Promise<PostPageData | null> {
  const isNumeric = /^\d+$/.test(identifier);
  const local = isNumeric
    ? getLocalPostByBackendId(Number(identifier))
    : getLocalPostBySlug(identifier);

  const id = isNumeric ? Number(identifier) : local?.backendId;
  if (id == null) return null;

  const [articles, categoryMap] = await Promise.all([
    getArticles(),
    getArticleCategoryMap(),
  ]);

  // The backend detail endpoint is unreliable, but the list endpoint already
  // returns the full article content.
  const article = articles.find((item) => item.id === id) ?? null;

  if (article && article.status === 0) return null;
  if (!article && !local) return null;

  const apiTitle = (article?.title || "").trim();
  const category =
    article?.categoryId != null
      ? categoryMap.get(article.categoryId) || ""
      : "";
  const title =
    (locale === "en" ? local?.title.en : apiTitle) ||
    local?.title[locale] ||
    apiTitle ||
    `Post ${id}`;
  const excerpt = (
    local?.excerpt[locale] ||
    (article?.summary || "").trim() ||
    excerptFromContent(article?.content || "")
  ).trim();
  const canonicalSlug = local?.slug || String(id);
  const cover =
    resolveAssetUrl(article?.cover) ||
    local?.cover ||
    fallbackCover(id);

  let markdown = "";
  let translated = true;

  // English always uses the local translation. Chinese prefers the live API
  // content so edits in the CMS show up, except for the RuoYi article whose
  // raw fenced code was cleaned up locally.
  const preferLocal =
    locale === "en" || id === 2 || !article;

  if (local && preferLocal) {
    try {
      markdown = getPostContent(local.slug, locale);
    } catch {
      markdown = "";
    }
  }

  if (!markdown && locale === "en") {
    translated = false;
  }

  if (!markdown && article) {
    markdown = prepareContent(article.content || "", apiTitle);
  }

  return {
    id,
    canonicalSlug,
    title,
    excerpt,
    date: normalizeDate(article?.createTime) || local?.date || "",
    cover,
    tags: local?.tags[locale] ?? (category ? [category] : []),
    markdown,
    translated,
  };
}

export async function getAdjacentDisplayPosts(
  locale: Locale,
  articleId: number,
) {
  const list = await getDisplayPosts(locale);
  const index = list.findIndex((post) => post.backendId === articleId);

  return {
    newer: index > 0 ? list[index - 1] : undefined,
    older:
      index >= 0 && index < list.length - 1 ? list[index + 1] : undefined,
  };
}

export async function getWorksForLocale(
  locale: Locale,
): Promise<LocalizedProduct[]> {
  const [works, categories] = await Promise.all([getWorks(), getCategories()]);

  if (works.length === 0) {
    return products.map((product) => localizeProduct(product, locale));
  }

  const workCategories = new Map(
    categories
      .filter((category) => category.type === 2)
      .map((category) => [category.id, category.name || ""]),
  );

  return works.map((work, index) => {
    const title = (work.title || "").trim() || `Work ${work.id}`;
    const local = products.find(
      (product) => product.title.toLowerCase() === title.toLowerCase(),
    );
    const categoryName =
      work.categoryId != null
        ? workCategories.get(work.categoryId) || ""
        : "";
    const description =
      (locale === "en" ? local?.description.en : work.description?.trim()) ||
      local?.description[locale] ||
      (work.description || "").trim();

    return {
      slug: local?.slug || `work-${work.id}`,
      title,
      description,
      cover: resolveAssetUrl(work.cover) || local?.cover,
      url: work.link?.trim() || work.github?.trim() || local?.url || "#",
      tags: local?.tags[locale] ?? (categoryName ? [categoryName] : []),
      category: local?.category || "other",
      date: normalizeDate(work.createTime) || local?.date || "",
      featured: true,
      initial:
        local?.initial || (title.charAt(0) || "W").toUpperCase(),
      gradient: local?.gradient || workPalette[index % workPalette.length],
    };
  });
}
