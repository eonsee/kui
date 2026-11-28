"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { getDictionary, type Locale } from "@/i18n";
import { localizePath, stripLocale } from "@/i18n/path";
import { Close, Menu } from "./icons";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

export function Header({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const pathname = usePathname();
  const currentPath = stripLocale(pathname);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? currentPath === "/" : currentPath.startsWith(href);

  const themeLabels = {
    light: dict.header.themeToLight,
    dark: dict.header.themeToDark,
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-b from-background/90 via-background/60 to-transparent backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-14">
          <Link
            href={localizePath(locale, "/")}
            className="flex items-center"
            aria-label={`${site.name} · ${dict.header.home}`}
          >
            <span className="font-serif text-lg italic">{site.name}</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            {site.nav.map((item) => (
              <Link
                key={item.key}
                href={localizePath(locale, item.href)}
                className={cn(
                  "text-sm transition-colors hover:text-foreground",
                  isActive(item.href)
                    ? "text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {dict.header.nav[item.key]}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher
            locale={locale}
            label={dict.header.switchLanguage}
          />
          <ThemeToggle labels={themeLabels} />
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="p-2 md:hidden"
          aria-label={open ? dict.header.closeMenu : dict.header.openMenu}
          aria-expanded={open}
        >
          {open ? (
            <Close className="size-5" />
          ) : (
            <Menu className="size-5" />
          )}
        </button>
      </div>

      {open ? (
        <div className="border-b border-border bg-background/95 px-4 py-4 backdrop-blur md:hidden">
          <nav className="flex flex-col gap-1">
            {site.nav.map((item) => (
              <Link
                key={item.key}
                href={localizePath(locale, item.href)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-muted",
                  isActive(item.href)
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {dict.header.nav[item.key]}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="px-3 text-xs text-muted-foreground">
              {dict.header.switchLanguage}
            </span>
            <LanguageSwitcher
              locale={locale}
              label={dict.header.switchLanguage}
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="px-3 text-xs text-muted-foreground">
              {dict.header.theme}
            </span>
            <ThemeToggle labels={themeLabels} />
          </div>
        </div>
      ) : null}
    </header>
  );
}
