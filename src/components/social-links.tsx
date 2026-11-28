import { site } from "@/data/site";
import { Globe, Github, Mail, Xiaohongshu, XLogo } from "./icons";

const icons = {
  github: Github,
  x: XLogo,
  xiaohongshu: Xiaohongshu,
  globe: Globe,
  mail: Mail,
} as const;

export function SocialLinks() {
  return (
    <div className="mt-8 flex items-center gap-3">
      {site.socials.map((social) => {
        const Icon = icons[social.icon];
        const external = social.href.startsWith("http");
        return (
          <a
            key={social.label}
            href={social.href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            aria-label={social.label}
            className="group flex size-10 items-center justify-center rounded-full border border-border bg-card transition-all hover:border-foreground/30 hover:bg-muted"
          >
            <Icon className="size-[18px] text-muted-foreground transition-colors group-hover:text-foreground" />
          </a>
        );
      })}
    </div>
  );
}
