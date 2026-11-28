import fs from "node:fs";
import path from "node:path";
import type { Locale } from "@/i18n";
import { slugify } from "./utils";

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

export function getPostContent(slug: string, locale: Locale): string {
  const filePath = path.join(
    process.cwd(),
    "content",
    "posts",
    locale,
    `${slug}.md`,
  );
  return fs.readFileSync(filePath, "utf8");
}

export function extractToc(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  let fenceChar: string | null = null;
  let fenceLength = 0;

  for (const line of markdown.split(/\r?\n/)) {
    const trimmed = line.trim();
    const fence = /^(`{3,}|~{3,})/.exec(trimmed);

    if (fence) {
      const marker = fence[1];
      if (!fenceChar) {
        fenceChar = marker[0];
        fenceLength = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLength) {
        fenceChar = null;
        fenceLength = 0;
      }
      continue;
    }

    if (fenceChar) continue;

    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;

    const text = match[2]
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\*\*([^*]*)\*\*/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .trim();

    items.push({
      id: slugify(text),
      text,
      level: match[1].length as 2 | 3,
    });
  }

  return items;
}

export function readingTime(markdown: string, locale: Locale): number {
  const text = markdown.replace(/```[\s\S]*?```/g, "");

  if (locale === "en") {
    const words = text.match(/[A-Za-z0-9']+/g)?.length ?? 0;
    return Math.max(1, Math.round(words / 220));
  }

  const characters = text.replace(/\s/g, "").length;
  return Math.max(1, Math.round(characters / 500));
}
