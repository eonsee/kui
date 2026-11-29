import Link from "next/link";
import { getCounts, listArticles, listWorks } from "@/lib/db/content";
import { PageHeader } from "../components";

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-border bg-background p-5 transition-colors hover:border-primary"
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </Link>
  );
}

export default async function AdminHomePage() {
  const counts = getCounts();
  const articles = listArticles().slice(0, 5);
  const works = listWorks().slice(0, 3);

  return (
    <div>
      <PageHeader
        title="仪表盘"
        description="内容更新后，网站会在几分钟内自动刷新；也可以在文章保存后立即生效。"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="文章" value={counts.articles} href="/admin/articles" />
        <Stat label="作品" value={counts.works} href="/admin/works" />
        <Stat label="分类" value={counts.categories} href="/admin/categories" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-border bg-background p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">最近文章</h2>
            <Link
              href="/admin/articles"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              全部
            </Link>
          </div>
          <ul className="divide-y divide-border text-sm">
            {articles.map((article) => (
              <li key={article.id}>
                <Link
                  href={`/admin/articles/${article.id}`}
                  className="flex items-center justify-between gap-4 py-2.5 hover:text-primary"
                >
                  <span className="truncate">{article.title || `文章 ${article.id}`}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {(article.createTime || "").slice(0, 10)}
                  </span>
                </Link>
              </li>
            ))}
            {articles.length === 0 ? (
              <li className="py-3 text-muted-foreground">还没有文章。</li>
            ) : null}
          </ul>
        </section>

        <section className="rounded-lg border border-border bg-background p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">作品</h2>
            <Link
              href="/admin/works"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              全部
            </Link>
          </div>
          <ul className="divide-y divide-border text-sm">
            {works.map((work) => (
              <li key={work.id}>
                <Link
                  href={`/admin/works/${work.id}`}
                  className="flex items-center justify-between gap-4 py-2.5 hover:text-primary"
                >
                  <span className="truncate">{work.title || `作品 ${work.id}`}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {(work.createTime || "").slice(0, 10)}
                  </span>
                </Link>
              </li>
            ))}
            {works.length === 0 ? (
              <li className="py-3 text-muted-foreground">还没有作品。</li>
            ) : null}
          </ul>
        </section>
      </div>
    </div>
  );
}
