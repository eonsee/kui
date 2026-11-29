import { unstable_cache } from "next/cache";
import type {
  BackendArticle,
  BackendCategory,
  BackendProfile,
  BackendWork,
} from "./db/types";

const API_BASE = (
  process.env.MAYEKUN_API_BASE || "https://www.mayekun.com/admin"
).replace(/\/$/, "");
const REVALIDATE = 300;
const TIMEOUT_MS = 10000;

type ApiEnvelope<T> = {
  code: number;
  ok: boolean;
  msg: string;
  data: T;
};

type PageResult<T> = {
  list: T[];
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
  ["mayekun-api", "profile"],
  { revalidate: REVALIDATE },
);

const cachedArticles = unstable_cache(
  () =>
    postList<BackendArticle>("/api/web/bArticle/queryPage", {
      pageNum: 1,
      pageSize: 100,
      searchCount: true,
    }),
  ["mayekun-api", "articles"],
  { revalidate: REVALIDATE },
);

const cachedWorks = unstable_cache(
  () =>
    postList<BackendWork>("/api/web/bWork/queryPage", {
      pageNum: 1,
      pageSize: 100,
      searchCount: true,
    }),
  ["mayekun-api", "works"],
  { revalidate: REVALIDATE },
);

const cachedCategories = unstable_cache(
  () =>
    postList<BackendCategory>("/api/web/bCategory/queryPage", {
      pageNum: 1,
      pageSize: 100,
      searchCount: true,
    }),
  ["mayekun-api", "categories"],
  { revalidate: REVALIDATE },
);

export function getApiProfile() {
  return cachedProfile();
}

export function getApiArticles() {
  return cachedArticles();
}

export function getApiWorks() {
  return cachedWorks();
}

export function getApiCategories() {
  return cachedCategories();
}
