import Link from "next/link";
import { site } from "@/data/site";
import { getFeaturedProducts } from "@/data/products";
import { getDictionary, type Locale } from "@/i18n";
import { localizePath } from "@/i18n/path";
import { ArrowUp, Github, Globe, Mail, Xiaohongshu, XLogo } from "./icons";

const socialIcons = {
  github: Github,
  x: XLogo,
  xiaohongshu: Xiaohongshu,
  globe: Globe,
  mail: Mail,
} as const;

type FooterLink = { label: string; href: string; external?: boolean };

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const featured = getFeaturedProducts(locale);

  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: dict.footer.features,
      links: site.nav.map((item) => ({
        label: dict.header.nav[item.key],
        href: localizePath(locale, item.href),
      })),
    },
    {
      title: dict.footer.works,
      links: featured.slice(0, 3).map((product) => ({
        label: product.title,
        href: product.url,
        external: product.url.startsWith("http"),
      })),
    },
    {
      title: dict.footer.links,
      links: [
        {
          label: dict.footer.github,
          href: "https://github.com/eonsee",
          external: true,
        },
        {
          label: dict.footer.gitee,
          href: "https://gitee.com/mayekun",
          external: true,
        },
        {
          label: dict.footer.website,
          href: "https://www.mayekun.com",
          external: true,
        },
      ],
    },
  ];

  return (
    <footer className="bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-7xl px-6 pt-14 pb-6 sm:px-10 sm:pt-16 lg:px-16">
        <p className="mb-12 max-w-2xl font-serif text-3xl leading-[1.15] tracking-tight text-neutral-100 sm:text-4xl">
          {dict.site.motto}
        </p>

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:gap-x-12 lg:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title} className="space-y-5">
              <p className="text-[13px] font-semibold tracking-wide text-neutral-100">
                {column.title}
              </p>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="text-sm text-neutral-400 transition-colors hover:text-neutral-100"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noopener noreferrer" : undefined}
                        className="text-sm text-neutral-400 transition-colors hover:text-neutral-100"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            {site.socials.map((social) => {
              const Icon = socialIcons[social.icon];
              const external = social.href.startsWith("http");
              return (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="text-neutral-300 transition-colors hover:text-neutral-100"
                >
                  <Icon className="size-[18px]" />
                </a>
              );
            })}
          </div>

          <a
            href="#top"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-neutral-700 px-4 text-sm text-neutral-200 transition-colors hover:bg-white/5 hover:text-neutral-50"
          >
            <ArrowUp className="size-4" />
            {dict.footer.backToTop}
          </a>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-neutral-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <a
            href="https://nextjs.org"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-700 bg-neutral-900 px-3.5 py-1.5 text-sm font-medium text-neutral-100 transition-colors hover:border-neutral-500 hover:bg-neutral-800"
          >
            <span>{dict.footer.builtWith}</span>
            <span aria-hidden className="text-red-500">
              ❤️
            </span>
            <span>Next.js</span>
          </a>

          <div className="flex flex-col gap-1 text-sm text-neutral-400 sm:flex-row sm:items-center sm:gap-3">
            <span>
              © {new Date().getFullYear()} {dict.footer.copyright}
            </span>
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-neutral-100"
            >
              {dict.footer.icp}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
