import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import type { ReactNode } from "react";
import type { Components } from "react-markdown";
import { slugify } from "@/lib/utils";

const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes?.["*"] || []), "className"],
    h1: ["id"],
    h2: ["id"],
    h3: ["id"],
    h4: ["id"],
    h5: ["id"],
    h6: ["id"],
    code: [
      ...(defaultSchema.attributes?.code || []),
      ["className", /^language-/],
    ],
    pre: [...(defaultSchema.attributes?.pre || []), "className"],
    span: [...(defaultSchema.attributes?.span || []), "className"],
    img: ["src", "alt", "title", "width", "height"],
  },
};

function textOf(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(textOf).join("");
  }
  if (children && typeof children === "object" && "props" in children) {
    return textOf(
      (children as { props: { children?: ReactNode } }).props.children,
    );
  }
  return "";
}

const components: Components = {
  h2({ children }) {
    return (
      <h2
        id={slugify(textOf(children))}
        className="mt-10 mb-3 scroll-mt-24 text-xl font-semibold tracking-tight text-foreground md:text-2xl"
      >
        {children}
      </h2>
    );
  },
  h3({ children }) {
    return (
      <h3
        id={slugify(textOf(children))}
        className="mt-8 mb-2 scroll-mt-24 text-lg font-semibold tracking-tight text-foreground md:text-xl"
      >
        {children}
      </h3>
    );
  },
  p({ children }) {
    return <p className="mt-4 leading-7 text-foreground/90">{children}</p>;
  },
  a({ href, children }) {
    const external = href?.startsWith("http");
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {children}
      </a>
    );
  },
  ul({ children }) {
    return (
      <ul className="mt-4 list-disc space-y-2 pl-6 marker:text-muted-foreground">
        {children}
      </ul>
    );
  },
  ol({ children }) {
    return (
      <ol className="mt-4 list-decimal space-y-2 pl-6 marker:text-muted-foreground">
        {children}
      </ol>
    );
  },
  li({ children }) {
    return <li className="leading-7 text-foreground/90">{children}</li>;
  },
  strong({ children }) {
    return <strong className="font-semibold text-foreground">{children}</strong>;
  },
  blockquote({ children }) {
    return (
      <blockquote className="my-6 border-l-2 border-primary/50 pl-4 text-muted-foreground italic">
        {children}
      </blockquote>
    );
  },
  code({ className, children }) {
    const isBlock = Boolean(className?.includes("language-"));
    if (isBlock) {
      return <code className={className}>{children}</code>;
    }
    return (
      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
        {children}
      </code>
    );
  },
  pre({ children }) {
    return (
      <pre className="my-5 overflow-x-auto rounded-xl border border-border bg-muted/50 p-4 font-mono text-sm leading-relaxed">
        {children}
      </pre>
    );
  },
  hr() {
    return <hr className="my-10 border-border" />;
  },
  img({ src, alt }) {
    return (
      <img
        src={typeof src === "string" ? src : undefined}
        alt={alt ?? ""}
        loading="lazy"
        className="my-6 w-full rounded-xl border border-border"
      />
    );
  },
  table({ children }) {
    return (
      <div className="my-6 w-full overflow-x-auto">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    );
  },
  th({ children }) {
    return (
      <th className="border-b border-border px-3 py-2 text-left font-semibold text-foreground">
        {children}
      </th>
    );
  },
  td({ children }) {
    return (
      <td className="border-b border-border px-3 py-2 text-foreground/90">
        {children}
      </td>
    );
  },
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="text-[15px] leading-7 text-foreground/90">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
