import type { LocalizedProduct } from "@/data/products";

export function ProductCard({ product }: { product: LocalizedProduct }) {
  return (
    <a
      href={product.url}
      target={product.url.startsWith("http") ? "_blank" : undefined}
      rel={product.url.startsWith("http") ? "noopener noreferrer" : undefined}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {product.cover ? (
          <img
            src={product.cover}
            alt={product.title}
            loading="lazy"
            className="size-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="relative flex size-full items-center justify-center overflow-hidden"
            style={{
              backgroundImage: `linear-gradient(135deg, ${product.gradient[0]}, ${product.gradient[1]})`,
            }}
          >
            <div
              aria-hidden
              className="absolute -top-10 -right-10 size-40 rounded-full border border-white/20"
            />
            <div
              aria-hidden
              className="absolute -bottom-14 -left-10 size-48 rounded-full border border-white/10"
            />
            <span className="font-serif text-6xl font-medium text-white/95">
              {product.initial}
            </span>
            <span className="absolute right-4 bottom-3 max-w-[70%] truncate font-mono text-[10px] tracking-[0.18em] text-white/60 uppercase">
              {product.title}
            </span>
          </div>
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="truncate text-base font-semibold tracking-tight text-foreground">
          {product.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {product.description}
        </p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </a>
  );
}
