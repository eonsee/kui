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
    title: dict.meta.pages.privacy.title,
    alternates: {
      canonical: `/${locale}/privacy`,
      languages: {
        "zh-CN": "/zh/privacy",
        en: "/en/privacy",
      },
    },
  };
}

export default async function PrivacyPage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const locale: Locale = raw;
  const dict = getDictionary(locale);
  const privacy = dict.legal.privacy;

  return (
    <LegalPage
      title={privacy.title}
      updated={dict.legal.updated}
      intro={privacy.intro}
      sections={privacy.sections}
    />
  );
}
