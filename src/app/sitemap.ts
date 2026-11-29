import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { locales } from "@/i18n";
import { getDisplayPosts } from "@/lib/content";

export const revalidate = 300;

const pages = ["", "/blog", "/products", "/about", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = locales.flatMap((locale) =>
    pages.map((page) => ({
      url: `${site.url}/${locale}${page}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: page === "" ? 1 : 0.7,
      alternates: {
        languages: Object.fromEntries(
          locales.map((item) => [item, `${site.url}/${item}${page}`]),
        ),
      },
    })),
  );

  const [zhPosts, enPosts] = await Promise.all([
    getDisplayPosts("zh"),
    getDisplayPosts("en"),
  ]);
  const postsByLocale = { zh: zhPosts, en: enPosts };

  const postRoutes = locales.flatMap((locale) =>
    postsByLocale[locale].map((post) => ({
      url: `${site.url}/${locale}/blog/${post.canonicalSlug}`,
      lastModified: post.date ? new Date(post.date) : new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.6,
      alternates: {
        languages: Object.fromEntries(
          locales.map((item) => [
            item,
            `${site.url}/${item}/blog/${post.canonicalSlug}`,
          ]),
        ),
      },
    })),
  );

  return [...staticRoutes, ...postRoutes];
}
