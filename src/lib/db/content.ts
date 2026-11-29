import { db } from "./index";
import type {
  ArticleInput,
  BackendArticle,
  BackendCategory,
  BackendProfile,
  BackendWork,
  CategoryInput,
  ProfileInput,
  WorkInput,
} from "./types";

type ProfileRow = {
  id: number;
  name: string | null;
  avatar: string | null;
  bio: string | null;
  title: string | null;
  location: string | null;
  email: string | null;
  github: string | null;
  gitee: string | null;
  website: string | null;
  twitter: string | null;
  weibo: string | null;
  juejin: string | null;
};

type ArticleRow = {
  id: number;
  title: string;
  summary: string;
  content: string;
  cover: string;
  category_id: number | null;
  author: string;
  read_time: number | null;
  views: number;
  is_recommend: number;
  is_top: number;
  status: number;
  create_time: string;
};

type WorkRow = {
  id: number;
  title: string;
  description: string;
  cover: string;
  images: string;
  category_id: number | null;
  link: string;
  github: string;
  is_recommend: number;
  sort: number;
  create_time: string;
};

type CategoryRow = {
  id: number;
  name: string;
  code: string;
  type: number;
  sort: number;
};

function nowSql(): string {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )}`;
}

export function normalizeDateTime(value: string): string {
  const raw = value.trim();
  if (!raw) return nowSql();

  const full = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/.exec(
    raw,
  );
  if (full) {
    return `${full[1]}-${full[2]}-${full[3]} ${full[4]}:${full[5]}:${
      full[6] ?? "00"
    }`;
  }

  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (dateOnly) {
    return `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]} 00:00:00`;
  }

  return nowSql();
}

function mapProfile(row: ProfileRow): BackendProfile {
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    bio: row.bio,
    title: row.title,
    location: row.location,
    email: row.email,
    github: row.github,
    gitee: row.gitee,
    website: row.website,
    twitter: row.twitter,
    weibo: row.weibo,
    juejin: row.juejin,
  };
}

function mapArticle(row: ArticleRow): BackendArticle {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    content: row.content,
    cover: row.cover,
    categoryId: row.category_id,
    author: row.author,
    readTime: row.read_time,
    views: row.views,
    isRecommend: row.is_recommend,
    isTop: row.is_top,
    status: row.status,
    createTime: row.create_time,
  };
}

function mapWork(row: WorkRow): BackendWork {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    cover: row.cover,
    images: row.images,
    categoryId: row.category_id,
    link: row.link,
    github: row.github,
    isRecommend: row.is_recommend,
    sort: row.sort,
    createTime: row.create_time,
  };
}

function mapCategory(row: CategoryRow): BackendCategory {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    type: row.type,
    sort: row.sort,
  };
}

export function getProfileRow(): BackendProfile | null {
  const row = db
    .prepare("SELECT * FROM profile WHERE id = 1")
    .get() as ProfileRow | undefined;
  return row ? mapProfile(row) : null;
}

export function saveProfile(input: ProfileInput): void {
  db.prepare(
    `UPDATE profile SET
      name = ?, avatar = ?, bio = ?, title = ?, location = ?, email = ?,
      github = ?, gitee = ?, website = ?, twitter = ?, weibo = ?, juejin = ?,
      updated_at = datetime('now')
    WHERE id = 1`,
  ).run(
    input.name,
    input.avatar,
    input.bio,
    input.title,
    input.location,
    input.email,
    input.github,
    input.gitee,
    input.website,
    input.twitter,
    input.weibo,
    input.juejin,
  );
}

export function listArticles(): BackendArticle[] {
  const rows = db
    .prepare("SELECT * FROM articles ORDER BY create_time DESC, id DESC")
    .all() as ArticleRow[];
  return rows.map(mapArticle);
}

export function getArticle(id: number): BackendArticle | null {
  const row = db
    .prepare("SELECT * FROM articles WHERE id = ?")
    .get(id) as ArticleRow | undefined;
  return row ? mapArticle(row) : null;
}

export function createArticle(input: ArticleInput): number {
  const info = db
    .prepare(
      `INSERT INTO articles
        (title, summary, content, cover, category_id, author, read_time, views,
         is_recommend, is_top, status, create_time, update_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    )
    .run(
      input.title,
      input.summary,
      input.content,
      input.cover,
      input.categoryId,
      input.author,
      input.readTime,
      input.views,
      input.isRecommend ? 1 : 0,
      input.isTop ? 1 : 0,
      input.status,
      normalizeDateTime(input.createTime),
    );
  return Number(info.lastInsertRowid);
}

export function updateArticle(id: number, input: ArticleInput): void {
  db.prepare(
    `UPDATE articles SET
      title = ?, summary = ?, content = ?, cover = ?, category_id = ?,
      author = ?, read_time = ?, views = ?, is_recommend = ?, is_top = ?,
      status = ?, create_time = ?, update_time = datetime('now')
    WHERE id = ?`,
  ).run(
    input.title,
    input.summary,
    input.content,
    input.cover,
    input.categoryId,
    input.author,
    input.readTime,
    input.views,
    input.isRecommend ? 1 : 0,
    input.isTop ? 1 : 0,
    input.status,
    normalizeDateTime(input.createTime),
    id,
  );
}

export function deleteArticle(id: number): void {
  db.prepare("DELETE FROM articles WHERE id = ?").run(id);
}

export function listWorks(): BackendWork[] {
  const rows = db
    .prepare("SELECT * FROM works ORDER BY sort ASC, create_time DESC, id DESC")
    .all() as WorkRow[];
  return rows.map(mapWork);
}

export function getWork(id: number): BackendWork | null {
  const row = db
    .prepare("SELECT * FROM works WHERE id = ?")
    .get(id) as WorkRow | undefined;
  return row ? mapWork(row) : null;
}

export function createWork(input: WorkInput): number {
  const info = db
    .prepare(
      `INSERT INTO works
        (title, description, cover, images, category_id, link, github,
         is_recommend, sort, create_time, update_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    )
    .run(
      input.title,
      input.description,
      input.cover,
      input.images,
      input.categoryId,
      input.link,
      input.github,
      input.isRecommend ? 1 : 0,
      input.sort,
      normalizeDateTime(input.createTime),
    );
  return Number(info.lastInsertRowid);
}

export function updateWork(id: number, input: WorkInput): void {
  db.prepare(
    `UPDATE works SET
      title = ?, description = ?, cover = ?, images = ?, category_id = ?,
      link = ?, github = ?, is_recommend = ?, sort = ?, create_time = ?,
      update_time = datetime('now')
    WHERE id = ?`,
  ).run(
    input.title,
    input.description,
    input.cover,
    input.images,
    input.categoryId,
    input.link,
    input.github,
    input.isRecommend ? 1 : 0,
    input.sort,
    normalizeDateTime(input.createTime),
    id,
  );
}

export function deleteWork(id: number): void {
  db.prepare("DELETE FROM works WHERE id = ?").run(id);
}

export function listCategories(): BackendCategory[] {
  const rows = db
    .prepare("SELECT * FROM categories ORDER BY type ASC, sort ASC, id ASC")
    .all() as CategoryRow[];
  return rows.map(mapCategory);
}

export function getCategory(id: number): BackendCategory | null {
  const row = db
    .prepare("SELECT * FROM categories WHERE id = ?")
    .get(id) as CategoryRow | undefined;
  return row ? mapCategory(row) : null;
}

export function createCategory(input: CategoryInput): number {
  const info = db
    .prepare(
      "INSERT INTO categories (name, code, type, sort) VALUES (?, ?, ?, ?)",
    )
    .run(input.name, input.code, input.type, input.sort);
  return Number(info.lastInsertRowid);
}

export function updateCategory(id: number, input: CategoryInput): void {
  db.prepare(
    "UPDATE categories SET name = ?, code = ?, type = ?, sort = ? WHERE id = ?",
  ).run(input.name, input.code, input.type, input.sort, id);
}

export function deleteCategory(id: number): void {
  db.prepare("DELETE FROM categories WHERE id = ?").run(id);
}

export function getCounts() {
  const articles = db
    .prepare("SELECT COUNT(*) AS count FROM articles")
    .get() as { count: number };
  const works = db
    .prepare("SELECT COUNT(*) AS count FROM works")
    .get() as { count: number };
  const categories = db
    .prepare("SELECT COUNT(*) AS count FROM categories")
    .get() as { count: number };

  return {
    articles: articles.count,
    works: works.count,
    categories: categories.count,
  };
}
