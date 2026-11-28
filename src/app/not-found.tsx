import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-32 text-center">
      <p className="font-serif text-7xl tracking-tight text-primary/80">404</p>
      <h1 className="mt-4 font-serif text-3xl tracking-tight">
        页面不存在 · Page not found
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        你访问的页面可能已被移动或删除。
        <br />
        The page you are looking for may have been moved or removed.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
      >
        返回首页 · Back home
      </Link>
    </div>
  );
}
