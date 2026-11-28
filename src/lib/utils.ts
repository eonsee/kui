import type { Locale } from "@/i18n";

export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(date: string, locale: Locale): string {
  const [year, month, day] = date.split("-").map(Number);

  if (locale === "en") {
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      },
    );
  }

  return `${year}年${month}月${day}日`;
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\p{Letter}\p{Number}\-_]/gu, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "section"
  );
}
