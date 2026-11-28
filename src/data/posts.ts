import type { Locale } from "@/i18n";

type LocalizedText = Record<Locale, string>;
type LocalizedList = Record<Locale, string[]>;

export type PostMeta = {
  slug: string;
  backendId: number;
  title: LocalizedText;
  excerpt: LocalizedText;
  date: string;
  cover: string;
  tags: LocalizedList;
};

export type LocalizedPost = Omit<PostMeta, "title" | "excerpt" | "tags"> & {
  title: string;
  excerpt: string;
  tags: string[];
};

export const posts: PostMeta[] = [
  {
    slug: "apple-us-account",
    backendId: 13,
    title: {
      zh: "苹果美区账号注册最稳方法",
      en: "The most reliable way to create a US Apple ID",
    },
    excerpt: {
      zh: "无需美国手机号和信用卡，注册苹果美区 Apple ID 的完整步骤。",
      en: "A complete guide to creating a US Apple ID without a US phone number or credit card.",
    },
    date: "2026-08-29",
    cover: "/covers/cover-6.svg",
    tags: {
      zh: ["Apple ID", "美区", "教程"],
      en: ["Apple ID", "US", "Guide"],
    },
  },
  {
    slug: "springboot-package-not-found",
    backendId: 12,
    title: {
      zh: "解决 SpringBoot 项目启动时提示程序包不存在的报错问题",
      en: "Fixing the Spring Boot “package does not exist” error",
    },
    excerpt: {
      zh: "快速解决 Spring Boot 启动时提示程序包不存在的依赖问题。",
      en: "Resolve the Spring Boot startup error caused by dependencies that did not load correctly.",
    },
    date: "2026-08-21",
    cover: "/covers/cover-5.svg",
    tags: {
      zh: ["Spring Boot", "Maven", "排查"],
      en: ["Spring Boot", "Maven", "Troubleshooting"],
    },
  },
  {
    slug: "ntp-time-server",
    backendId: 11,
    title: {
      zh: "Meinberg-NTP + NetTime 内网时间服务器同步工具使用教程",
      en: "Setting up an internal NTP server with Meinberg NTP + NetTime",
    },
    excerpt: {
      zh: "从安装到配置，搭建 Meinberg NTP + NetTime 内网时间同步服务。",
      en: "Install and configure Meinberg NTP and NetTime to sync time across an internal network.",
    },
    date: "2026-08-20",
    cover: "/covers/cover-4.svg",
    tags: {
      zh: ["NTP", "运维", "内网"],
      en: ["NTP", "Operations", "LAN"],
    },
  },
  {
    slug: "ai-readme-skill",
    backendId: 10,
    title: {
      zh: "一个 Skill 让 AI 帮你写出漂亮的项目 README",
      en: "A Skill that helps AI write a beautiful project README",
    },
    excerpt: {
      zh: "用一个 Agent Skill，让 AI 生成结构清晰、排版漂亮的项目 README。",
      en: "Use an Agent Skill to generate a well-structured, polished project README with AI.",
    },
    date: "2026-07-01",
    cover: "/covers/cover-3.svg",
    tags: {
      zh: ["AI", "Skill", "写作"],
      en: ["AI", "Skill", "Writing"],
    },
  },
  {
    slug: "mqtt-quick-start",
    backendId: 7,
    title: {
      zh: "MQTT 入门速成文档",
      en: "MQTT quick-start guide",
    },
    excerpt: {
      zh: "用生活化的类比讲清 MQTT 的核心概念、工作模式与 Topic 设计。",
      en: "Learn MQTT concepts, working modes, and topic design through everyday analogies.",
    },
    date: "2026-06-29",
    cover: "/covers/cover-2.svg",
    tags: {
      zh: ["MQTT", "IoT", "后端"],
      en: ["MQTT", "IoT", "Backend"],
    },
  },
  {
    slug: "ruoyi-template-layout",
    backendId: 2,
    title: {
      zh: "若依模板布局设计",
      en: "RuoYi template layout design",
    },
    excerpt: {
      zh: "记录若依后台模板的布局调整、样式改写与常用代码片段。",
      en: "Layout adjustments, style overrides, and handy code snippets for RuoYi admin templates.",
    },
    date: "2026-06-18",
    cover: "/covers/cover-1.svg",
    tags: {
      zh: ["若依", "Vue", "DevOps"],
      en: ["RuoYi", "Vue", "DevOps"],
    },
  },
];

export function localizePost(post: PostMeta, locale: Locale): LocalizedPost {
  return {
    ...post,
    title: post.title[locale],
    excerpt: post.excerpt[locale],
    tags: post.tags[locale],
  };
}

export const sortedPosts = [...posts].sort((a, b) =>
  a.date < b.date ? 1 : -1,
);

export function getPosts(locale: Locale): LocalizedPost[] {
  return sortedPosts.map((post) => localizePost(post, locale));
}

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug);
}

export function getLocalPostBySlug(slug: string) {
  return posts.find((post) => post.slug === slug);
}

export function getLocalPostByBackendId(id: number) {
  return posts.find((post) => post.backendId === id);
}

export function getAdjacentPosts(slug: string) {
  const index = sortedPosts.findIndex((post) => post.slug === slug);
  return {
    newer: index > 0 ? sortedPosts[index - 1] : undefined,
    older:
      index >= 0 && index < sortedPosts.length - 1
        ? sortedPosts[index + 1]
        : undefined,
  };
}
