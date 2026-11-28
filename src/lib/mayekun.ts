import { unstable_cache } from "next/cache";
import { site } from "@/data/site";

const API_BASE = (
  process.env.MAYEKUN_API_BASE || "https://www.mayekun.com/admin"
).replace(/\/$/, "");
const ASSET_BASE = (
  process.env.MAYEKUN_ASSET_BASE || "https://www.mayekun.com"
).replace(/\/$/, "");
const REVALIDATE = 300;
const TIMEOUT_MS = 10000;

type ApiEnvelope<T> = {
  code: number;
  ok: boolean;
  msg: string;
  data: T;
};

export type PageResult<T> = {
  pageNum: number;
  pageSize: number;
  total: number;
  pages: number;
  list: T[];
  emptyFlag?: boolean;
};

export type BackendProfile = {
  id: number;
  name?: string | null;
  avatar?: string | null;
  bio?: string | null;
  title?: string | null;
  location?: string | null;
  email?: string | null;
  github?: string | null;
  gitee?: string | null;
  website?: string | null;
  twitter?: string | null;
  weibo?: string | null;
  juejin?: string | null;
};

export type BackendArticle = {
  id: number;
  title?: string | null;
  summary?: string | null;
  content?: string | null;
  cover?: string | null;
  categoryId?: number | null;
  author?: string | null;
  readTime?: number | null;
  views?: number | null;
  isRecommend?: number | null;
  isTop?: number | null;
  status?: number | null;
  createTime?: string | null;
};

export type BackendWork = {
  id: number;
  title?: string | null;
  description?: string | null;
  cover?: string | null;
  images?: string | null;
  categoryId?: number | null;
  link?: string | null;
  github?: string | null;
  isRecommend?: number | null;
  createTime?: string | null;
};

export type BackendCategory = {
  id: number;
  name?: string | null;
  code?: string | null;
  type?: number | null;
};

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

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REVALIDATE },
    });

    if (!response.ok) return null;

    const body = (await response.json()) as ApiEnvelope<T>;
    if (!body || body.code !== 0 || !body.ok) return null;
    return body.data;
  } catch {
    return null;
  }
}

async function postList<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<T[]> {
  const data = await request<PageResult<T>>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return data?.list ?? [];
}

const cachedProfile = unstable_cache(
  () => request<BackendProfile>("/api/web/bProfile/detail/1"),
  ["mayekun", "profile"],
  { revalidate: REVALIDATE },
);

const cachedArticles = unstable_cache(
  () =>
    postList<BackendArticle>("/api/web/bArticle/queryPage", {
      pageNum: 1,
      pageSize: 100,
      searchCount: true,
    }),
  ["mayekun", "articles"],
  { revalidate: REVALIDATE },
);

const cachedWorks = unstable_cache(
  () =>
    postList<BackendWork>("/api/web/bWork/queryPage", {
      pageNum: 1,
      pageSize: 100,
      searchCount: true,
    }),
  ["mayekun", "works"],
  { revalidate: REVALIDATE },
);

const cachedCategories = unstable_cache(
  () =>
    postList<BackendCategory>("/api/web/bCategory/queryPage", {
      pageNum: 1,
      pageSize: 100,
      searchCount: true,
    }),
  ["mayekun", "categories"],
  { revalidate: REVALIDATE },
);

export function getProfile() {
  return cachedProfile();
}

export function getArticles() {
  return cachedArticles();
}

export function getWorks() {
  return cachedWorks();
}

export function getCategories() {
  return cachedCategories();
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

  return {
    featured:
      articles.length > 0
        ? articles.filter((article) => article.isRecommend === 1).length
        : null,
    articles: articles.length > 0 ? articles.length : null,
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

  const isAbsolute = /^(https?:)?\/\//i.test(value);
  if (!isAbsolute && !value.startsWith("/")) return undefined;

  try {
    const parsed = new URL(value, ASSET_BASE);

    // The API returns a private storage host for some uploads; it is not
    // reachable from the public site.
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

  // Relative image paths in the CMS content cannot be resolved on this site.
  text = text.replace(/!\[([^\]]*)\]\((?!https?:\/\/|\/admin\/)[^)]*\)/g, "");
  text = text.replace(
    /!\[([^\]]*)\]\(https?:\/\/172\.20\.10\.9[^)]*\)/g,
    "",
  );
  text = text.replace(
    /<img\b[^>]*src=["'](?!https?:\/\/|\/admin\/)[^"']*["'][^>]*>/gi,
    "",
  );
  text = text.replace(/https?:\/\/api\.mayekun\.com/gi, ASSET_BASE);

  return text.trim();
}
