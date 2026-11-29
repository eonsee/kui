import { notFound } from "next/navigation";
import { ArticleForm } from "../article-form";
import { PageHeader } from "../../../components";
import { getArticle, listCategories } from "@/lib/db/content";

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const article = getArticle(Number(id));

  if (!article) notFound();

  const categories = listCategories().filter((category) => category.type === 1);

  return (
    <div>
      <PageHeader title="编辑文章" description={`#${article.id}`} />
      <ArticleForm article={article} categories={categories} error={error} />
    </div>
  );
}
