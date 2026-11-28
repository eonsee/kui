import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "@/components/icons";
import { site } from "@/data/site";
import { getDictionary, isLocale, type Locale } from "@/i18n";
import { localizePath } from "@/i18n/path";
import { getSiteProfile } from "@/lib/mayekun";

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
    title: dict.meta.pages.about.title,
    description: dict.meta.pages.about.description,
    alternates: {
      canonical: `/${locale}/about`,
      languages: {
        "zh-CN": "/zh/about",
        en: "/en/about",
      },
    },
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const locale: Locale = raw;
  const dict = getDictionary(locale);
  const about = dict.about;
  const profile = await getSiteProfile();
  const role =
    locale === "zh" ? profile?.title || dict.site.role : dict.site.role;
  const location =
    locale === "zh"
      ? profile?.location || dict.site.location
      : dict.site.location;

  const contacts = [
    {
      label: about.contactGithub,
      value: "@eonsee",
      href: profile?.github || "https://github.com/eonsee",
      external: true,
    },
    {
      label: about.contactX,
      value: "@oaken_ai",
      href: "https://x.com/oaken_ai",
      external: true,
    },
    {
      label: about.contactXiaohongshu,
      value: "1492770259",
      href: "https://www.xiaohongshu.com/user/profile/61bb05e400000000100089b4",
      external: true,
    },
    {
      label: about.contactGitee,
      value: "@mayekun",
      href: profile?.gitee || "https://gitee.com/mayekun",
      external: true,
    },
    {
      label: about.contactWebsite,
      value: "mayekun.com",
      href: profile?.website || "https://www.mayekun.com",
      external: true,
    },
    {
      label: about.contactEmail,
      value: site.email,
      href: `mailto:${site.email}`,
      external: false,
    },
  ];

  return (
    <div className="px-6 py-12 md:px-8 md:py-16">
      <article className="mx-auto max-w-3xl">
        <Link
          href={localizePath(locale, "/")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          {dict.header.home}
        </Link>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {about.title}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {role} · {location}
        </p>

        <div className="mt-6 text-[15px] leading-7 text-foreground/90">
          {about.intro.map((paragraph) => (
            <p key={paragraph} className="mt-2 leading-7 text-foreground/90">
              {paragraph}
            </p>
          ))}

          <p className="mt-5 border-l-2 border-primary/50 pl-4 text-muted-foreground italic">
            {about.quote}
          </p>

          <h2 className="mt-6 mb-2 scroll-mt-24 text-lg font-semibold tracking-tight text-foreground md:text-xl">
            {about.stackTitle}
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {about.stack.map((item) => (
              <li key={item.label} className="leading-7 text-foreground/90">
                <strong className="font-semibold text-foreground">
                  {item.label}
                </strong>
                {about.colon}
                {item.items}
              </li>
            ))}
          </ul>

          <h2 className="mt-6 mb-2 scroll-mt-24 text-lg font-semibold tracking-tight text-foreground md:text-xl">
            {about.siteTitle}
          </h2>
          <p className="mt-2 leading-7 text-foreground/90">
            {about.siteBefore}
            <Link
              href={localizePath(locale, "/blog")}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {about.siteLink}
            </Link>
            {about.siteAfter}
          </p>

          <h2 className="mt-6 mb-2 scroll-mt-24 text-lg font-semibold tracking-tight text-foreground md:text-xl">
            {about.contactTitle}
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {contacts.map((contact) => (
              <li key={contact.label} className="leading-7 text-foreground/90">
                {contact.label}
                {about.colon}
                <a
                  href={contact.href}
                  target={contact.external ? "_blank" : undefined}
                  rel={contact.external ? "noopener noreferrer" : undefined}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {contact.value}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
}
