import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "登录 · oaken",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ changed?: string }>;
}) {
  if (await getSession()) redirect("/admin");

  const { changed } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-sm rounded-lg border border-border bg-background p-6 shadow-sm">
        <h1 className="text-lg font-semibold">oaken 后台</h1>
        <p className="mb-6 mt-1 text-sm text-muted-foreground">
          登录后管理文章、作品与个人信息。
        </p>

        {changed ? (
          <p className="mb-4 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400">
            密码已更新，请重新登录。
          </p>
        ) : null}

        <LoginForm />

        <p className="mt-6 text-center text-xs text-muted-foreground">
          初始密码见服务器 <code>data/.admin-password</code>，登录后可修改。
        </p>
        <p className="mt-2 text-center text-xs">
          <Link href="/zh" className="text-muted-foreground hover:text-foreground">
            返回网站
          </Link>
        </p>
      </div>
    </main>
  );
}
