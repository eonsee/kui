import Link from "next/link";
import { deleteArticleAction } from "@/app/admin/actions";
import { ConfirmSubmit } from "../../confirm-submit";
import { PageHeader, primaryButtonClass } from "../../components";
import { listArticles, listCategories } from "@/lib/db/content";

export default async function AdminArticlesPage() {
  const articles = listArticles();
  const categories = new Map(
    listCategories()
      .filter((category) => category.type === 1)
      .map((category) => [category.id, category.name || ""]),
  );

  return (
    <div>
      <PageHeader
        title="文章"
        description="文章正文使用 Markdown，发布后中文站会自动更新。"
        action={
          <Link href="/admin/articles/new" className={primaryButtonClass}>
            新建文章
          </Link>
        }
      />

      <div className="overflow-x-auto rounded-lg border border-border bg-background">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-border text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">标题</th>
              <th className="px-4 py-3 font-medium">分类</th>
              <th className="px-4 py-3 font-medium">状态</th>
              <th className="px-4 py-3 font-medium">发布时间</th>
              <th className="px-4 py-3 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {articles.map((article) => (
              <tr key={article.id} className="hover:bg-muted/50">
                <td className="px-4 py-3 text-muted-foreground">{article.id}</td>
                <td className="max-w-[320px] px-4 py-3">
                  <Link
                    href={`/admin/articles/${article.id}`}
                    className="block truncate font-medium hover:text-primary"
                  >
                    {article.title || `文章 ${article.id}`}
                  </Link>
                  {article.isRecommend === 1 ? (
                    <span className="text-xs text-primary">推荐</span>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {article.categoryId != null
                    ? categories.get(article.categoryId) || "—"
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  {article.status === 0 ? "草稿" : "已发布"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {article.createTime || "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      href={`/admin/articles/${article.id}`}
                      className="text-sm hover:text-primary"
                    >
                      编辑
                    </Link>
                    <form action={deleteArticleAction}>
                      <input type="hidden" name="id" value={article.id} />
                      <ConfirmSubmit
                        message="确定删除这篇文章吗？此操作无法撤销。"
                        className="text-sm text-red-500 hover:underline"
                      >
                        删除
                      </ConfirmSubmit>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {articles.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  还没有文章，点击右上角「新建文章」开始。
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
