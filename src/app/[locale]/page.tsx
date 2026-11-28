import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "@/components/icons";
import { PostCard } from "@/components/post-card";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { SocialLinks } from "@/components/social-links";
import { getDisplayPosts, getWorksForLocale } from "@/lib/content";
import { getSiteProfile, getSiteStats } from "@/lib/mayekun";
import { site } from "@/data/site";
import { getDictionary, isLocale, type Locale } from "@/i18n";
import { localizePath } from "@/i18n/path";

type Props = {
  params: Promise<{ locale: string }>;
};

export const revalidate = 300;

export default async function HomePage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const locale: Locale = raw;
  const dict = getDictionary(locale);
  const [works, posts, stats, profile] = await Promise.all([
    getWorksForLocale(locale),
    getDisplayPosts(locale),
    getSiteStats(),
    getSiteProfile(),
  ]);

  const fallbackStats = dict.site.stats;
  const heroStats = [
    {
      value: stats.featured ?? Number(fallbackStats[0].value),
      label: fallbackStats[0].label,
    },
    {
      value: stats.articles ?? Number(fallbackStats[1].value),
      label: fallbackStats[1].label,
    },
    {
      value: stats.projects ?? Number(fallbackStats[2].value),
      label: fallbackStats[2].label,
    },
  ];
  const avatar = profile?.avatar || site.avatar;
  const name = profile?.name || site.name;
  const role =
    locale === "zh" ? profile?.title || dict.site.role : dict.site.role;

  return (
    <>
      <section className="relative px-4 pt-16 pb-12 sm:pt-24">
        <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-14">
          <div className="flex flex-col items-center text-center">
            <img
              src={avatar}
              alt={name}
              className="h-44 w-36 rounded-2xl object-cover object-[50%_28%] shadow-xl ring-1 ring-border"
            />
            <h1 className="mt-8 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
              {name}
            </h1>
            <p className="mt-5 text-base font-medium tracking-widest text-muted-foreground uppercase">
              {role}
            </p>
            <div className="mt-8 flex items-center justify-center gap-8 sm:gap-10">
              {heroStats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="font-serif text-3xl font-medium leading-none text-foreground">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs tracking-wide text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
            <SocialLinks />
          </div>

          <div className="lg:pt-2">
            <h2 className="flex items-center gap-3 font-serif text-3xl font-normal tracking-tight sm:text-4xl">
              <span className="h-px w-8 bg-primary/60" aria-hidden />
              {dict.home.about}
            </h2>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
              {dict.site.heroBio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-8">
              <Link
                href={localizePath(locale, "/about")}
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {dict.home.more}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="products" className="scroll-mt-20 px-4 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={dict.home.worksTitle}
            subtitle={dict.home.worksSubtitle}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href={localizePath(locale, "/products")}
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {dict.home.allWorks}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section id="posts" className="scroll-mt-20 px-4 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <SectionHeading
            title={dict.home.postsTitle}
            subtitle={dict.home.postsSubtitle}
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 6).map((post) => (
              <PostCard key={post.slug} post={post} locale={locale} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href={localizePath(locale, "/blog")}
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {dict.home.allPosts}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
