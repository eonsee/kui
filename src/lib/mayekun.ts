import { unstable_cache } from "next/cache";
import { site } from "@/data/site";
import { USE_REMOTE_API } from "@/lib/content-source";
import type {
  BackendArticle,
  BackendCategory,
  BackendProfile,
  BackendWork,
} from "@/lib/db/types";
import {
  getApiArticles,
  getApiCategories,
  getApiProfile,
  getApiWorks,
} from "./mayekun-api";

export type {
  BackendArticle,
  BackendCategory,
  BackendProfile,
  BackendWork,
} from "@/lib/db/types";

export { USE_REMOTE_API };

const ASSET_BASE = (
  process.env.MAYEKUN_ASSET_BASE || "https://www.mayekun.com"
).replace(/\/$/, "");
const REVALIDATE = 300;

export type SiteProfile = {
  name: string;
  title: string;
  bio: string;
  location: string;
  email: string;
  avatar: string;
  github?: string;
  gitee?: string;
  website?: string;
};

export type SiteStats = {
  featured: number | null;
  articles: number | null;
  projects: number | null;
};

const cachedProfile = unstable_cache(
  async () => {
    const { getProfileRow } = await import("./db/content");
    return getProfileRow();
  },
  ["oaken-db", "profile"],
  { revalidate: REVALIDATE, tags: ["profile"] },
);

const cachedArticles = unstable_cache(
  async () => {
    const { listArticles } = await import("./db/content");
    return listArticles();
  },
  ["oaken-db", "articles"],
  { revalidate: REVALIDATE, tags: ["articles"] },
);

const cachedWorks = unstable_cache(
  async () => {
    const { listWorks } = await import("./db/content");
    return listWorks();
  },
  ["oaken-db", "works"],
  { revalidate: REVALIDATE, tags: ["works"] },
);

const cachedCategories = unstable_cache(
  async () => {
    const { listCategories } = await import("./db/content");
    return listCategories();
  },
  ["oaken-db", "categories"],
  { revalidate: REVALIDATE, tags: ["categories"] },
);

export function getProfile() {
  return USE_REMOTE_API ? getApiProfile() : cachedProfile();
}

export function getArticles() {
  return USE_REMOTE_API ? getApiArticles() : cachedArticles();
}

export function getWorks() {
  return USE_REMOTE_API ? getApiWorks() : cachedWorks();
}

export function getCategories() {
  return USE_REMOTE_API ? getApiCategories() : cachedCategories();
}

export async function getSiteProfile(): Promise<SiteProfile | null> {
  const profile = await getProfile();
  if (!profile) return null;

  return {
    name: profile.name?.trim() || site.name,
    title: profile.title?.trim() || "",
    bio: profile.bio?.trim() || "",
    location: profile.location?.trim() || "",
    email: profile.email?.trim() || site.email,
    avatar: resolveAssetUrl(profile.avatar) || site.avatar,
    github: profile.github?.trim() || undefined,
    gitee: profile.gitee?.trim() || undefined,
    website: profile.website?.trim() || undefined,
  };
}

export async function getSiteStats(): Promise<SiteStats> {
  const [articles, works] = await Promise.all([getArticles(), getWorks()]);
  const published = articles.filter((article) => article.status !== 0);

  return {
    featured:
      published.length > 0
        ? published.filter((article) => article.isRecommend === 1).length
        : null,
    articles: published.length > 0 ? published.length : null,
    projects: works.length > 0 ? works.length : null,
  };
}

export async function getArticleCategoryMap() {
  const categories = await getCategories();
  return new Map(
    categories
      .filter((category) => category.type === 1)
      .map((category) => [category.id, category.name || ""]),
  );
}

export function resolveAssetUrl(url?: string | null): string | undefined {
  if (!url) return undefined;

  const value = url.trim();
  if (!value) return undefined;
  if (value.startsWith("data:")) return value;

  // Uploads managed by this site's own admin backend.
  if (value.startsWith("/uploads/")) return value;

  const isAbsolute = /^(https?:)?\/\//i.test(value);
  if (!isAbsolute && !value.startsWith("/")) return undefined;

  try {
    const parsed = new URL(value, ASSET_BASE);

    // Private storage host left over from the old backend.
    if (parsed.hostname === "172.20.10.9") return undefined;

    if (
      parsed.hostname === "api.mayekun.com" ||
      parsed.hostname === "www.mayekun.com"
    ) {
      return `${ASSET_BASE}${parsed.pathname}${parsed.search}`;
    }

    if (value.startsWith("/")) {
      return `${ASSET_BASE}${value}`;
    }

    return value;
  } catch {
    return undefined;
  }
}

export function normalizeDate(value?: string | null): string {
  if (!value) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : value;
}

export function sortByCreatedAtDesc<T extends { createTime?: string | null }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) =>
    (b.createTime || "").localeCompare(a.createTime || ""),
  );
}

export function isDisplayableArticle(article: BackendArticle): boolean {
  const title = (article.title || "").trim();
  const content = (article.content || "").trim();

  if (content.length < 50) return false;
  if (/测试/.test(title)) return false;

  return true;
}

export function excerptFromContent(content: string): string {
  return content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*_`~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

export function prepareContent(content: string, title: string): string {
  let text = (content || "").replace(/\r\n/g, "\n");

  const heading = /^\s*#\s+(.+?)\s*\n+/.exec(text);
  if (heading && heading[1].trim() === title.trim()) {
    text = text.slice(heading[0].length);
  }

  // Relative image paths from the old CMS cannot be resolved here; local
  // uploads and absolute URLs are kept.
  text = text.replace(
    /!\[([^\]]*)\]\((?!https?:\/\/|\/admin\/|\/uploads\/)[^)]*\)/g,
    "",
  );
  text = text.replace(
    /!\[([^\]]*)\]\(https?:\/\/172\.20\.10\.9[^)]*\)/g,
    "",
  );
  text = text.replace(
    /<img\b[^>]*src=["'](?!https?:\/\/|\/admin\/|\/uploads\/)[^"']*["'][^>]*>/gi,
    "",
  );
  text = text.replace(/https?:\/\/api\.mayekun\.com/gi, ASSET_BASE);

  return text.trim();
}
