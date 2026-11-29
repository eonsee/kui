import { db, DB_PATH } from "../src/lib/db";
import { saveRemoteImage } from "../src/lib/uploads";

const SOURCE = (
  process.env.MAYEKUN_SOURCE_API || "https://www.mayekun.com/admin/api/web"
).replace(/\/+$/, "");
const ASSET = (
  process.env.MAYEKUN_SOURCE_ASSET || "https://www.mayekun.com"
).replace(/\/+$/, "");
const FORCE = process.argv.includes("--force");

type Envelope<T> = { code: number; ok: boolean; data: T };
type PageResult<T> = { list: T[] };

type SourceProfile = {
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

type SourceArticle = {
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

type SourceWork = {
  id: number;
  title?: string | null;
  description?: string | null;
  cover?: string | null;
  images?: string | null;
  categoryId?: number | null;
  link?: string | null;
  github?: string | null;
  isRecommend?: number | null;
  sort?: number | null;
  createTime?: string | null;
};

type SourceCategory = {
  id: number;
  name?: string | null;
  code?: string | null;
  type?: number | null;
  sort?: number | null;
};

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T | null> {
  try {
    const response = await fetch(`${SOURCE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) return null;

    const body = (await response.json()) as Envelope<T>;
    if (!body || body.code !== 0 || !body.ok) return null;
    return body.data;
  } catch {
    return null;
  }
}

async function queryPage<T>(path: string): Promise<T[]> {
  const data = await request<PageResult<T>>(path, {
    method: "POST",
    body: JSON.stringify({ pageNum: 1, pageSize: 100, searchCount: true }),
  });
  return data?.list ?? [];
}

function text(value?: string | null): string {
  return (value || "").trim();
}

function int(value?: number | null, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function nullableInt(value?: number | null): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function isMayekunImage(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === "mayekun.com" || host.endsWith(".mayekun.com");
  } catch {
    return false;
  }
}

async function localizeImage(value?: string | null): Promise<string> {
  const raw = text(value);
  if (!raw || raw.startsWith("/uploads/")) return raw;

  const absolute = /^https?:\/\//i.test(raw)
    ? raw
    : `${ASSET}${raw.startsWith("/") ? "" : "/"}${raw}`;

  const local = await saveRemoteImage(absolute);
  return local ?? raw;
}

async function localizeContent(value?: string | null): Promise<string> {
  let content = text(value);
  const urls = new Set<string>();

  for (const match of content.matchAll(
    /!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g,
  )) {
    urls.add(match[1]);
  }
  for (const match of content.matchAll(
    /<img\b[^>]*src=["'](https?:\/\/[^"']+)["']/gi,
  )) {
    urls.add(match[1]);
  }

  for (const url of urls) {
    if (!isMayekunImage(url)) continue;
    const local = await saveRemoteImage(url);
    if (local) content = content.split(url).join(local);
  }

  return content;
}

function upsertProfile(profile: SourceProfile) {
  const existing = db
    .prepare("SELECT name FROM profile WHERE id = 1")
    .get() as { name: string | null } | undefined;

  if (!FORCE && existing?.name) {
    console.log("· 个人信息已存在，跳过（加 --force 可覆盖）");
    return;
  }

  db.prepare(
    `UPDATE profile SET
      name = ?, avatar = ?, bio = ?, title = ?, location = ?, email = ?,
      github = ?, gitee = ?, website = ?, twitter = ?, weibo = ?, juejin = ?,
      updated_at = datetime('now')
    WHERE id = 1`,
  ).run(
    text(profile.name),
    text(profile.avatar),
    text(profile.bio),
    text(profile.title),
    text(profile.location),
    text(profile.email),
    text(profile.github),
    text(profile.gitee),
    text(profile.website),
    text(profile.twitter),
    text(profile.weibo),
    text(profile.juejin),
  );
  console.log("· 个人信息已导入");
}

function upsertCategories(categories: SourceCategory[]) {
  const conflict = FORCE
    ? `ON CONFLICT(id) DO UPDATE SET
        name = excluded.name, code = excluded.code,
        type = excluded.type, sort = excluded.sort`
    : "ON CONFLICT(id) DO NOTHING";

  const statement = db.prepare(
    `INSERT INTO categories (id, name, code, type, sort)
     VALUES (?, ?, ?, ?, ?) ${conflict}`,
  );

  for (const category of categories) {
    statement.run(
      category.id,
      text(category.name),
      text(category.code),
      int(category.type, 1),
      int(category.sort),
    );
  }

  console.log(`· 分类：${categories.length} 条`);
}

async function upsertArticles(articles: SourceArticle[]) {
  const conflict = FORCE
    ? `ON CONFLICT(id) DO UPDATE SET
        title = excluded.title, summary = excluded.summary,
        content = excluded.content, cover = excluded.cover,
        category_id = excluded.category_id, author = excluded.author,
        read_time = excluded.read_time, views = excluded.views,
        is_recommend = excluded.is_recommend, is_top = excluded.is_top,
        status = excluded.status, create_time = excluded.create_time,
        update_time = datetime('now')`
    : "ON CONFLICT(id) DO NOTHING";

  const statement = db.prepare(
    `INSERT INTO articles
      (id, title, summary, content, cover, category_id, author, read_time,
       views, is_recommend, is_top, status, create_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ${conflict}`,
  );

  let index = 0;
  for (const article of articles) {
    index += 1;
    const cover = await localizeImage(article.cover);
    const content = await localizeContent(article.content);

    statement.run(
      article.id,
      text(article.title),
      text(article.summary),
      content,
      cover,
      nullableInt(article.categoryId),
      text(article.author),
      nullableInt(article.readTime),
      int(article.views),
      int(article.isRecommend),
      int(article.isTop),
      int(article.status, 1),
      text(article.createTime) || new Date().toISOString().slice(0, 19).replace("T", " "),
    );

    if (index % 10 === 0) {
      console.log(`  … ${index}/${articles.length}`);
    }
  }

  console.log(`· 文章：${articles.length} 条`);
}

async function upsertWorks(works: SourceWork[]) {
  const conflict = FORCE
    ? `ON CONFLICT(id) DO UPDATE SET
        title = excluded.title, description = excluded.description,
        cover = excluded.cover, images = excluded.images,
        category_id = excluded.category_id, link = excluded.link,
        github = excluded.github, is_recommend = excluded.is_recommend,
        sort = excluded.sort, create_time = excluded.create_time,
        update_time = datetime('now')`
    : "ON CONFLICT(id) DO NOTHING";

  const statement = db.prepare(
    `INSERT INTO works
      (id, title, description, cover, images, category_id, link, github,
       is_recommend, sort, create_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ${conflict}`,
  );

  for (const work of works) {
    const cover = await localizeImage(work.cover);

    statement.run(
      work.id,
      text(work.title),
      text(work.description),
      cover,
      text(work.images),
      nullableInt(work.categoryId),
      text(work.link),
      text(work.github),
      int(work.isRecommend),
      int(work.sort),
      text(work.createTime) || new Date().toISOString().slice(0, 19).replace("T", " "),
    );
  }

  console.log(`· 作品：${works.length} 条`);
}

async function main() {
  console.log(`从 ${SOURCE} 导入数据到 ${DB_PATH}${FORCE ? "（覆盖模式）" : ""}`);

  const [profile, categories, articles, works] = await Promise.all([
    request<SourceProfile>("/bProfile/detail/1"),
    queryPage<SourceCategory>("/bCategory/queryPage"),
    queryPage<SourceArticle>("/bArticle/queryPage"),
    queryPage<SourceWork>("/bWork/queryPage"),
  ]);

  if (!profile && categories.length === 0 && articles.length === 0) {
    console.error("无法读取源接口，请检查网络或 MAYEKUN_SOURCE_API。");
    process.exitCode = 1;
    return;
  }

  if (profile) {
    profile.avatar = await localizeImage(profile.avatar);
    upsertProfile(profile);
  }
  upsertCategories(categories);
  await upsertArticles(articles);
  await upsertWorks(works);

  console.log("完成。启动服务后访问 /admin 登录后台。");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
