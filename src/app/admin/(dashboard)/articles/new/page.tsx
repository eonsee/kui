import { ArticleForm } from "../article-form";
import { PageHeader } from "../../../components";
import { listCategories } from "@/lib/db/content";

export default async function NewArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const categories = listCategories().filter((category) => category.type === 1);

  return (
    <div>
      <PageHeader title="新建文章" />
      <ArticleForm categories={categories} error={error} />
    </div>
  );
}
