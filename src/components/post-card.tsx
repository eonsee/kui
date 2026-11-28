import Link from "next/link";
import type { LocalizedPost } from "@/data/posts";
import { site } from "@/data/site";
import type { Locale } from "@/i18n";
import { localizePath } from "@/i18n/path";
import { formatDate } from "@/lib/utils";
import { Calendar } from "./icons";

export function PostCard({
  post,
  locale,
}: {
  post: LocalizedPost;
  locale: Locale;
}) {
  return (
    <Link
      href={localizePath(locale, `/blog/${post.slug}`)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md"
    >
      <img
        src={post.cover}
        alt={post.title}
        width={640}
        height={360}
        loading="lazy"
        className="aspect-video w-full object-cover object-center"
      />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-medium leading-snug group-hover:underline group-hover:underline-offset-4">
          {post.title}
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {post.excerpt}
        </p>
        <div className="mt-auto flex items-center gap-2 pt-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="size-3.5" />
            {formatDate(post.date, locale)}
          </span>
          <span className="flex-1" />
          <span className="inline-flex items-center gap-2">
            <img
              src={site.avatar}
              alt={site.name}
              width={20}
              height={20}
              loading="lazy"
              className="size-5 rounded-full object-cover"
            />
            {site.name}
          </span>
        </div>
      </div>
    </Link>
  );
}
