import type { Locale } from "./index";

export function localizePath(locale: Locale, path: string): string {
  const normalized =
    path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${normalized}`;
}

export function stripLocale(pathname: string): string {
  return pathname.replace(/^\/(zh|en)(?=\/|$)/, "") || "/";
}
