import type { Locale } from "@/i18n";

export type ProductCategory = "dev" | "other";

export type LocalizedText = Record<Locale, string>;
export type LocalizedList = Record<Locale, string[]>;

export type Product = {
  slug: string;
  title: string;
  description: LocalizedText;
  cover?: string;
  url: string;
  tags: LocalizedList;
  category: ProductCategory;
  date: string;
  featured?: boolean;
  initial: string;
  gradient: [string, string];
};

export type LocalizedProduct = Omit<Product, "description" | "tags"> & {
  description: string;
  tags: string[];
};

export const products: Product[] = [
  {
    slug: "k-ui",
    title: "k-ui",
    description: {
      zh: "基于 Vue 3 + TypeScript 构建的现代个人博客系统，支持文章发布、作品展示与成长轨迹。",
      en: "A modern personal blog built with Vue 3 + TypeScript, with posts, works, and a growth timeline.",
    },
    url: "https://www.mayekun.com",
    tags: {
      zh: ["Vue 3", "TypeScript", "博客系统"],
      en: ["Vue 3", "TypeScript", "Blog"],
    },
    category: "dev",
    date: "2026-06",
    featured: true,
    initial: "K",
    gradient: ["#f4c56b", "#b56a2c"],
  },
  {
    slug: "doprint",
    title: "Doprint",
    description: {
      zh: "极致的打印设计器，支持套打、数据绑定，直连 MySQL，支持多种本地数据源。",
      en: "A drag-and-drop print designer with overlay printing, data binding, and direct MySQL connections.",
    },
    url: "https://doprint.fios.top/",
    tags: {
      zh: ["TypeScript", "打印设计器", "MySQL"],
      en: ["TypeScript", "Print designer", "MySQL"],
    },
    category: "dev",
    date: "2026-11",
    featured: true,
    initial: "D",
    gradient: ["#a9b8d8", "#3d4d75"],
  },
  {
    slug: "lodop-doc",
    title: "lodop-doc",
    description: {
      zh: "基于 Lodop 官方手册设计的可视化文档阅读站。",
      en: "A visual documentation site built from the official Lodop manual.",
    },
    url: "https://lodop.soloop.top/",
    tags: {
      zh: ["JavaScript", "文档站", "打印"],
      en: ["JavaScript", "Docs", "Printing"],
    },
    category: "dev",
    date: "2026-10",
    featured: true,
    initial: "L",
    gradient: ["#b7c79a", "#55683c"],
  },
  {
    slug: "ruoyi-vericode",
    title: "ruoyi-vericode",
    description: {
      zh: "若依测试接口工具验证码预览器。",
      en: "A CAPTCHA previewer for RuoYi API testing tools.",
    },
    url: "https://code.fios.top/",
    tags: {
      zh: ["若依", "验证码", "工具"],
      en: ["RuoYi", "CAPTCHA", "Tools"],
    },
    category: "dev",
    date: "2026-08",
    featured: true,
    initial: "R",
    gradient: ["#89c7b4", "#2f6d62"],
  },
  {
    slug: "artery-music",
    title: "artery-music",
    description: {
      zh: "基于 PC + 网页端的动脉音乐，完整开源，支持二次开发。",
      en: "An open-source online music system for desktop and web, ready for secondary development.",
    },
    url: "https://gitee.com/mayekun/artery-music-maven",
    tags: {
      zh: ["Java", "MyBatis", "音乐"],
      en: ["Java", "MyBatis", "Music"],
    },
    category: "other",
    date: "2026-06",
    featured: true,
    initial: "A",
    gradient: ["#e8a58f", "#9c4b3d"],
  },
];

export function localizeProduct(
  product: Product,
  locale: Locale,
): LocalizedProduct {
  return {
    ...product,
    description: product.description[locale],
    tags: product.tags[locale],
  };
}

export function getProducts(locale: Locale): LocalizedProduct[] {
  return products.map((product) => localizeProduct(product, locale));
}

export function getFeaturedProducts(locale: Locale): LocalizedProduct[] {
  return products
    .filter((product) => product.featured)
    .slice(0, 6)
    .map((product) => localizeProduct(product, locale));
}
