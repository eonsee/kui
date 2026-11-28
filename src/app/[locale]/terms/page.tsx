import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPage } from "@/components/legal-page";
import { getDictionary, isLocale, type Locale } from "@/i18n";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};

  const locale = raw;
  const dict = getDictionary(locale);

  return {
    title: dict.meta.pages.terms.title,
    alternates: {
      canonical: `/${locale}/terms`,
      languages: {
        "zh-CN": "/zh/terms",
        en: "/en/terms",
      },
    },
  };
}

export default async function TermsPage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const locale: Locale = raw;
  const dict = getDictionary(locale);
  const terms = dict.legal.terms;

  return (
    <LegalPage
      title={terms.title}
      updated={dict.legal.updated}
      intro={terms.intro}
      sections={terms.sections}
    />
  );
}
