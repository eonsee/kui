import Link from "next/link";
import {
  changePasswordAction,
  saveProfileAction,
} from "@/app/admin/actions";
import {
  ErrorNotice,
  Field,
  inputClass,
  PageHeader,
  primaryButtonClass,
  SuccessNotice,
  textareaClass,
} from "../../components";
import { resolveAssetUrl } from "@/lib/mayekun";
import { getProfileRow } from "@/lib/db/content";

export default async function AdminProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const profile = getProfileRow();
  const avatar = resolveAssetUrl(profile?.avatar) ?? "";

  return (
    <div>
      <PageHeader
        title="个人信息"
        description="这些信息会显示在关于页和首页头像位置；留空时使用站点默认配置。"
      />

      <SuccessNotice message={saved ? "个人信息已保存。" : undefined} />
      <ErrorNotice message={error} />

      <form
        action={saveProfileAction}
        className="grid gap-6 lg:grid-cols-[1fr_320px]"
      >
        <div className="space-y-4 rounded-lg border border-border bg-background p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="姓名">
              <input
                name="name"
                defaultValue={profile?.name ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="职位 / 一句话头衔">
              <input
                name="title"
                defaultValue={profile?.title ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="所在地">
              <input
                name="location"
                defaultValue={profile?.location ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="邮箱">
              <input
                name="email"
                type="email"
                defaultValue={profile?.email ?? ""}
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="简介">
            <textarea
              name="bio"
              rows={5}
              defaultValue={profile?.bio ?? ""}
              className={textareaClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="GitHub">
              <input
                name="github"
                defaultValue={profile?.github ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="Gitee">
              <input
                name="gitee"
                defaultValue={profile?.gitee ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="个人网站">
              <input
                name="website"
                defaultValue={profile?.website ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="X / Twitter">
              <input
                name="twitter"
                defaultValue={profile?.twitter ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="微博">
              <input
                name="weibo"
                defaultValue={profile?.weibo ?? ""}
                className={inputClass}
              />
            </Field>
            <Field label="掘金">
              <input
                name="juejin"
                defaultValue={profile?.juejin ?? ""}
                className={inputClass}
              />
            </Field>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="space-y-3 rounded-lg border border-border bg-background p-4">
            <Field label="头像">
              <input
                name="avatar"
                defaultValue={profile?.avatar ?? ""}
                placeholder="/uploads/... 或图片地址"
                className={inputClass}
              />
            </Field>

            {avatar ? (
              <img
                src={avatar}
                alt=""
                className="h-32 w-32 rounded-full border border-border object-cover"
              />
            ) : null}

            <input
              type="file"
              name="avatarFile"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              className="block w-full text-xs text-muted-foreground file:mr-2 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-xs"
            />
          </div>

          <button type="submit" className={`${primaryButtonClass} w-full`}>
            保存个人信息
          </button>
        </aside>
      </form>

      <section className="mt-10 max-w-xl rounded-lg border border-border bg-background p-5">
        <h2 className="font-semibold">修改密码</h2>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">
          修改后所有登录会话会失效，需要重新登录。
        </p>

        <form action={changePasswordAction} className="space-y-4">
          <Field label="当前密码">
            <input
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              className={inputClass}
              required
            />
          </Field>
          <Field label="新密码">
            <input
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              className={inputClass}
              required
            />
          </Field>
          <Field label="确认新密码">
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              className={inputClass}
              required
            />
          </Field>
          <button type="submit" className={primaryButtonClass}>
            更新密码
          </button>
        </form>
      </section>

      <p className="mt-6 text-sm text-muted-foreground">
        忘记密码时可以删除数据库中的管理员记录后重启服务，或用服务器上的{" "}
        <code>data/.admin-password</code> 初始密码登录。
      </p>
      <p className="mt-1 text-sm">
        <Link href="/admin" className="text-muted-foreground hover:text-foreground">
          返回仪表盘
        </Link>
      </p>
    </div>
  );
}
