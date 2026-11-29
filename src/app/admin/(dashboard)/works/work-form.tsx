import Link from "next/link";
import { deleteWorkAction, saveWorkAction } from "@/app/admin/actions";
import {
  ErrorNotice,
  Field,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
  toDateTimeInput,
} from "../../components";
import { ConfirmSubmit } from "../../confirm-submit";
import { resolveAssetUrl } from "@/lib/mayekun";
import type { BackendCategory, BackendWork } from "@/lib/db/types";

export function WorkForm({
  work,
  categories,
  error,
}: {
  work?: BackendWork | null;
  categories: BackendCategory[];
  error?: string;
}) {
  const cover = resolveAssetUrl(work?.cover) ?? "";

  return (
    <div className="space-y-6">
      <form
        action={saveWorkAction}
        className="grid gap-6 lg:grid-cols-[1fr_320px]"
      >
        <input type="hidden" name="id" value={work?.id ?? ""} />

        <div className="space-y-4">
          <ErrorNotice message={error} />

          <Field label="标题">
            <input
              name="title"
              defaultValue={work?.title ?? ""}
              className={inputClass}
              required
            />
          </Field>

          <Field label="描述">
            <textarea
              name="description"
              rows={5}
              defaultValue={work?.description ?? ""}
              className={inputClass}
            />
          </Field>

          <Field label="图集" hint="每行一个图片地址，暂时不影响页面展示。">
            <textarea
              name="images"
              rows={4}
              defaultValue={work?.images ?? ""}
              className={textareaClass}
              spellCheck={false}
            />
          </Field>
        </div>

        <aside className="space-y-4">
          <div className="space-y-4 rounded-lg border border-border bg-background p-4">
            <Field label="分类">
              <select
                name="categoryId"
                defaultValue={work?.categoryId ?? ""}
                className={inputClass}
              >
                <option value="">未分类</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="作品链接">
              <input
                name="link"
                defaultValue={work?.link ?? ""}
                placeholder="https://..."
                className={inputClass}
              />
            </Field>

            <Field label="GitHub">
              <input
                name="github"
                defaultValue={work?.github ?? ""}
                placeholder="https://github.com/..."
                className={inputClass}
              />
            </Field>

            <Field label="排序" hint="数字越小越靠前。">
              <input
                name="sort"
                type="number"
                defaultValue={work?.sort ?? 0}
                className={inputClass}
              />
            </Field>

            <Field label="创建时间">
              <input
                name="createTime"
                type="datetime-local"
                defaultValue={toDateTimeInput(work?.createTime)}
                className={inputClass}
              />
            </Field>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isRecommend"
                defaultChecked={work?.isRecommend === 1}
              />
              推荐
            </label>
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-background p-4">
            <Field label="封面">
              <input
                name="cover"
                defaultValue={work?.cover ?? ""}
                placeholder="/uploads/... 或图片地址"
                className={inputClass}
              />
            </Field>

            {cover ? (
              <img
                src={cover}
                alt=""
                className="aspect-video w-full rounded-md border border-border object-cover"
              />
            ) : null}

            <input
              type="file"
              name="coverFile"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              className="block w-full text-xs text-muted-foreground file:mr-2 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-xs"
            />
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" className={primaryButtonClass}>
              保存
            </button>
            <Link href="/admin/works" className={secondaryButtonClass}>
              取消
            </Link>
          </div>
        </aside>
      </form>

      {work ? (
        <form action={deleteWorkAction} className="border-t border-border pt-4">
          <input type="hidden" name="id" value={work.id} />
          <ConfirmSubmit
            message="确定删除这个作品吗？此操作无法撤销。"
            className="text-sm text-red-500 hover:underline"
          >
            删除这个作品
          </ConfirmSubmit>
        </form>
      ) : null}
    </div>
  );
}
