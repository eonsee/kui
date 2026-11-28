"use client";

import { useState } from "react";
import type {
  LocalizedProduct,
  ProductCategory,
} from "@/data/products";
import { ProductCard } from "./product-card";
import { cn } from "@/lib/utils";

type Category = ProductCategory | "all";

export function ProductsExplorer({
  products,
  categories,
  emptyText,
}: {
  products: LocalizedProduct[];
  categories: { key: Category; label: string }[];
  emptyText: string;
}) {
  const [active, setActive] = useState<Category>("all");

  const visible =
    active === "all"
      ? products
      : products.filter((product) => product.category === active);

  return (
    <div className="w-full">
      <div className="mb-10 flex flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <button
            key={category.key}
            type="button"
            onClick={() => setActive(category.key)}
            aria-pressed={active === category.key}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              active === category.key
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">{emptyText}</p>
      ) : null}
    </div>
  );
}
