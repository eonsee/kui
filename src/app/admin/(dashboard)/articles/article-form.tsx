import Link from "next/link";
import {
  deleteArticleAction,
  saveArticleAction,
} from "@/app/admin/actions";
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
import type { BackendArticle, BackendCategory } from "@/lib/db/types";

export function ArticleForm({
  article,
  categories,
  error,
}: {
  article?: BackendArticle | null;
  categories: BackendCategory[];
  error?: string;
}) {
  const cover = resolveAssetUrl(article?.cover) ?? "";

  return (
    <div className="space-y-6">
      <form
        action={saveArticleAction}
        className="grid gap-6 lg:grid-cols-[1fr_320px]"
      >
        <input type="hidden" name="id" value={article?.id ?? ""} />

        <div className="space-y-4">
          <ErrorNotice message={error} />

          <Field label="标题">
            <input
              name="title"
              defaultValue={article?.title ?? ""}
              className={inputClass}
              required
            />
          </Field>

          <Field label="摘要" hint="留空时博客列表会从正文自动截取。">
            <textarea
              name="summary"
              rows={3}
              defaultValue={article?.summary ?? ""}
              className={inputClass}
            />
          </Field>

          <Field label="正文（Markdown）">
            <textarea
              name="content"
              rows={26}
              defaultValue={article?.content ?? ""}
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
                defaultValue={article?.categoryId ?? ""}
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

            <Field label="作者">
              <input
                name="author"
                defaultValue={article?.author ?? ""}
                className={inputClass}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="阅读时长（分钟）">
                <input
                  name="readTime"
                  type="number"
                  min={0}
                  defaultValue={article?.readTime ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="浏览量">
                <input
                  name="views"
                  type="number"
                  min={0}
                  defaultValue={article?.views ?? 0}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="发布时间">
              <input
                name="createTime"
                type="datetime-local"
                defaultValue={toDateTimeInput(article?.createTime)}
                className={inputClass}
              />
            </Field>

            <Field label="状态">
              <select
                name="status"
                defaultValue={String(article?.status ?? 1)}
                className={inputClass}
              >
                <option value="1">已发布</option>
                <option value="0">草稿</option>
              </select>
            </Field>

            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isRecommend"
                  defaultChecked={article?.isRecommend === 1}
                />
                首页推荐
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isTop"
                  defaultChecked={article?.isTop === 1}
                />
                置顶
              </label>
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-background p-4">
            <Field label="封面">
              <input
                name="cover"
                defaultValue={article?.cover ?? ""}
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
            <Link href="/admin/articles" className={secondaryButtonClass}>
              取消
            </Link>
          </div>
        </aside>
      </form>

      {article ? (
        <form
          action={deleteArticleAction}
          className="border-t border-border pt-4"
        >
          <input type="hidden" name="id" value={article.id} />
          <ConfirmSubmit
            message="确定删除这篇文章吗？此操作无法撤销。"
            className="text-sm text-red-500 hover:underline"
          >
            删除这篇文章
          </ConfirmSubmit>
        </form>
      ) : null}
    </div>
  );
}
