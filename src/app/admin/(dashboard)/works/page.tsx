import Link from "next/link";
import { deleteWorkAction } from "@/app/admin/actions";
import { ConfirmSubmit } from "../../confirm-submit";
import { PageHeader, primaryButtonClass } from "../../components";
import { listCategories, listWorks } from "@/lib/db/content";

export default async function AdminWorksPage() {
  const works = listWorks();
  const categories = new Map(
    listCategories()
      .filter((category) => category.type === 2)
      .map((category) => [category.id, category.name || ""]),
  );

  return (
    <div>
      <PageHeader
        title="作品"
        description="标题、描述与链接会同步到作品页。"
        action={
          <Link href="/admin/works/new" className={primaryButtonClass}>
            新建作品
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
              <th className="px-4 py-3 font-medium">排序</th>
              <th className="px-4 py-3 font-medium">创建时间</th>
              <th className="px-4 py-3 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {works.map((work) => (
              <tr key={work.id} className="hover:bg-muted/50">
                <td className="px-4 py-3 text-muted-foreground">{work.id}</td>
                <td className="max-w-[320px] px-4 py-3">
                  <Link
                    href={`/admin/works/${work.id}`}
                    className="block truncate font-medium hover:text-primary"
                  >
                    {work.title || `作品 ${work.id}`}
                  </Link>
                  {work.isRecommend === 1 ? (
                    <span className="text-xs text-primary">推荐</span>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {work.categoryId != null
                    ? categories.get(work.categoryId) || "—"
                    : "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {work.sort ?? 0}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {work.createTime || "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      href={`/admin/works/${work.id}`}
                      className="text-sm hover:text-primary"
                    >
                      编辑
                    </Link>
                    <form action={deleteWorkAction}>
                      <input type="hidden" name="id" value={work.id} />
                      <ConfirmSubmit
                        message="确定删除这个作品吗？此操作无法撤销。"
                        className="text-sm text-red-500 hover:underline"
                      >
                        删除
                      </ConfirmSubmit>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {works.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  还没有作品，点击右上角「新建作品」开始。
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
