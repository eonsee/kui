import zh from "./dictionaries/zh";
import en from "./dictionaries/en";

export const locales = ["zh", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "zh";

export type Dictionary = typeof zh;

const dictionaries: Record<Locale, Dictionary> = { zh, en };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
