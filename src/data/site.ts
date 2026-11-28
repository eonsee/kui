export type NavKey = "blog" | "works" | "about";

export const site = {
  name: "oaken",
  url: "https://www.mayekun.com",
  avatar: "https://www.mayekun.com/my.jpg",
  email: "2532615203@qq.com",
  nav: [
    { key: "blog" as const, href: "/blog" },
    { key: "works" as const, href: "/products" },
    { key: "about" as const, href: "/about" },
  ],
  socials: [
    {
      label: "GitHub",
      href: "https://github.com/eonsee",
      icon: "github" as const,
    },
    {
      label: "X",
      href: "https://x.com/oaken_ai",
      icon: "x" as const,
    },
    {
      label: "Xiaohongshu",
      href: "https://www.xiaohongshu.com/user/profile/61bb05e400000000100089b4",
      icon: "xiaohongshu" as const,
    },
    {
      label: "Website",
      href: "https://www.mayekun.com",
      icon: "globe" as const,
    },
    {
      label: "Email",
      href: "mailto:2532615203@qq.com",
      icon: "mail" as const,
    },
  ],
};

export type Social = (typeof site.socials)[number];
