import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { TableOfContents } from "@/components/toc";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "@/components/icons";
import { posts } from "@/data/posts";
import { site } from "@/data/site";
import { getDictionary, isLocale, type Locale } from "@/i18n";
import { localizePath } from "@/i18n/path";
import { getAdjacentDisplayPosts, getPostPageData } from "@/lib/content";
import { extractToc, readingTime } from "@/lib/posts";
import { formatDate } from "@/lib/utils";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export const revalidate = 300;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) return {};

  const locale: Locale = raw;
  const data = await getPostPageData(slug, locale);
  if (!data) return {};

  const cover = data.cover.startsWith("http")
    ? data.cover
    : `${site.url}${data.cover}`;
  const canonicalPath = `/${locale}/blog/${data.canonicalSlug}`;

  return {
    title: data.title,
    description: data.excerpt,
    alternates: {
      canonical: canonicalPath,
      languages: {
        "zh-CN": `/zh/blog/${data.canonicalSlug}`,
        en: `/en/blog/${data.canonicalSlug}`,
      },
    },
    openGraph: {
      type: "article",
      title: data.title,
      description: data.excerpt,
      images: [cover],
      publishedTime: data.date,
      locale: locale === "zh" ? "zh_CN" : "en_US",
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();

  const locale: Locale = raw;
  const data = await getPostPageData(slug, locale);
  if (!data) notFound();

  if (data.canonicalSlug !== slug) {
    redirect(localizePath(locale, `/blog/${data.canonicalSlug}`));
  }

  const dict = getDictionary(locale);
  const toc = extractToc(data.markdown);
  const minutes = readingTime(data.markdown, locale);
  const { newer, older } = await getAdjacentDisplayPosts(locale, data.id);
  const readingLabel = dict.blog.readingTime.replace("{n}", String(minutes));

  return (
    <div className="px-6 py-12 md:px-8 md:py-16">
      <div className="mx-auto flex max-w-3xl justify-center gap-12 xl:max-w-6xl">
        <article className="w-full max-w-3xl">
          <Link
            href={localizePath(locale, "/blog")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
            {dict.blog.back}
          </Link>

          <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {data.title}
          </h1>
          <p className="mt-3 text-muted-foreground">{data.excerpt}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <img
                src={site.avatar}
                alt={site.name}
                width={20}
                height={20}
                className="size-5 rounded-full object-cover"
              />
              {site.name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-4" />
              {formatDate(data.date, locale)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" />
              {readingLabel}
            </span>
          </div>

          <img
            src={data.cover}
            alt={data.title}
            className="mt-8 mb-8 w-full rounded-2xl border border-border object-cover"
          />

          {!data.translated ? (
            <p className="mb-8 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm leading-relaxed text-foreground/80">
              {dict.blog.untranslated}
            </p>
          ) : null}

          <Markdown>{data.markdown}</Markdown>

          <div className="mt-10 flex flex-wrap gap-2">
            {data.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>

          <nav className="mt-12 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
            {newer ? (
              <Link
                href={localizePath(locale, `/blog/${newer.slug}`)}
                className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/20"
              >
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ChevronLeft className="size-3.5" />
                  {dict.blog.newer}
                </span>
                <p className="mt-1.5 text-sm font-medium group-hover:underline group-hover:underline-offset-4">
                  {newer.title}
                </p>
              </Link>
            ) : (
              <span />
            )}
            {older ? (
              <Link
                href={localizePath(locale, `/blog/${older.slug}`)}
                className="group rounded-xl border border-border bg-card p-4 text-right transition-colors hover:border-foreground/20"
              >
                <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                  {dict.blog.older}
                  <ChevronRight className="size-3.5" />
                </span>
                <p className="mt-1.5 text-sm font-medium group-hover:underline group-hover:underline-offset-4">
                  {older.title}
                </p>
              </Link>
            ) : null}
          </nav>
        </article>

        <TableOfContents items={toc} label={dict.blog.toc} />
      </div>
    </div>
  );
}
