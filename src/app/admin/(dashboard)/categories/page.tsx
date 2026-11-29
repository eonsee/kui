import {
  deleteCategoryAction,
  saveCategoryAction,
} from "@/app/admin/actions";
import {
  ErrorNotice,
  Field,
  inputClass,
  PageHeader,
  primaryButtonClass,
} from "../../components";
import { ConfirmSubmit } from "../../confirm-submit";
import { listCategories } from "@/lib/db/content";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const categories = listCategories();

  return (
    <div>
      <PageHeader
        title="分类"
        description="文章分类（type=1）与作品分类（type=2）分开管理。删除分类后，原有内容会保留但显示为未分类。"
      />

      <ErrorNotice message={error} />

      <section className="mb-8 rounded-lg border border-border bg-background p-5">
        <h2 className="mb-4 font-semibold">新建分类</h2>
        <form action={saveCategoryAction} className="grid gap-3 sm:grid-cols-[1fr_140px_120px_100px_auto]">
          <input
            name="name"
            placeholder="分类名称"
            className={inputClass}
            required
          />
          <input name="code" placeholder="英文标识（可选）" className={inputClass} />
          <select name="type" defaultValue="1" className={inputClass}>
            <option value="1">文章分类</option>
            <option value="2">作品分类</option>
          </select>
          <input
            name="sort"
            type="number"
            defaultValue={0}
            className={inputClass}
            aria-label="排序"
          />
          <button type="submit" className={primaryButtonClass}>
            添加
          </button>
        </form>
      </section>

      <div className="space-y-4">
        {categories.map((category) => (
          <div
            key={category.id}
            className="rounded-lg border border-border bg-background p-5"
          >
            <form
              action={saveCategoryAction}
              className="grid gap-3 sm:grid-cols-[1fr_140px_120px_100px_auto]"
            >
              <input type="hidden" name="id" value={category.id} />
              <Field label={`分类 #${category.id}`}>
                <input
                  name="name"
                  defaultValue={category.name ?? ""}
                  className={inputClass}
                  required
                />
              </Field>
              <Field label="英文标识">
                <input
                  name="code"
                  defaultValue={category.code ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="类型">
                <select
                  name="type"
                  defaultValue={String(category.type ?? 1)}
                  className={inputClass}
                >
                  <option value="1">文章分类</option>
                  <option value="2">作品分类</option>
                </select>
              </Field>
              <Field label="排序">
                <input
                  name="sort"
                  type="number"
                  defaultValue={category.sort ?? 0}
                  className={inputClass}
                />
              </Field>
              <div className="flex items-end">
                <button type="submit" className={primaryButtonClass}>
                  保存
                </button>
              </div>
            </form>

            <form action={deleteCategoryAction} className="mt-3">
              <input type="hidden" name="id" value={category.id} />
              <ConfirmSubmit
                message="确定删除这个分类吗？"
                className="text-sm text-red-500 hover:underline"
              >
                删除分类
              </ConfirmSubmit>
            </form>
          </div>
        ))}

        {categories.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            还没有分类。
          </p>
        ) : null}
      </div>
    </div>
  );
}
