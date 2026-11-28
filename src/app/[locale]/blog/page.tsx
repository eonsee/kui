import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { getDisplayPosts } from "@/lib/content";
import { getDictionary, isLocale, type Locale } from "@/i18n";

type Props = {
  params: Promise<{ locale: string }>;
};

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};

  const locale = raw;
  const dict = getDictionary(locale);

  return {
    title: dict.meta.pages.blog.title,
    description: dict.meta.pages.blog.description,
    alternates: {
      canonical: `/${locale}/blog`,
      languages: {
        "zh-CN": "/zh/blog",
        en: "/en/blog",
      },
    },
  };
}

export default async function BlogPage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const locale: Locale = raw;
  const dict = getDictionary(locale);
  const posts = await getDisplayPosts(locale);

  return (
    <div className="px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mb-16 text-center">
          <h1 className="font-serif text-4xl font-normal tracking-tight sm:text-5xl">
            {dict.blog.title}
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-muted-foreground">
            {dict.blog.subtitle}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} locale={locale} />
          ))}
        </div>
        {posts.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">
            {dict.blog.empty}
          </p>
        ) : null}
      </div>
    </div>
  );
}
