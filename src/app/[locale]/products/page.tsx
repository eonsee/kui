import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductsExplorer } from "@/components/products-explorer";
import { getDictionary, isLocale, type Locale } from "@/i18n";
import { getWorksForLocale } from "@/lib/content";

type Props = {
  params: Promise<{ locale: string }>;
};

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};

  const locale = raw;
  const dict = getDictionary(locale);

  return {
    title: dict.meta.pages.works.title,
    description: dict.meta.pages.works.description,
    alternates: {
      canonical: `/${locale}/products`,
      languages: {
        "zh-CN": "/zh/products",
        en: "/en/products",
      },
    },
  };
}

export default async function ProductsPage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const locale: Locale = raw;
  const dict = getDictionary(locale);
  const products = await getWorksForLocale(locale);

  const categories = [
    { key: "all" as const, label: dict.works.all },
    { key: "dev" as const, label: dict.works.dev },
    { key: "other" as const, label: dict.works.other },
  ];

  return (
    <div className="overflow-x-clip">
      <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:py-24">
        <div className="mb-14 text-center">
          <h1 className="font-serif text-4xl font-normal tracking-tight sm:text-5xl">
            {dict.works.title}
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-muted-foreground">
            {dict.works.subtitle}
          </p>
        </div>
        <ProductsExplorer
          products={products}
          categories={categories}
          emptyText={dict.works.empty}
        />
      </div>
    </div>
  );
}
