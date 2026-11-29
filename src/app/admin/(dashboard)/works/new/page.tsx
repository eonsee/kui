import { WorkForm } from "../work-form";
import { PageHeader } from "../../../components";
import { listCategories } from "@/lib/db/content";

export default async function NewWorkPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const categories = listCategories().filter((category) => category.type === 2);

  return (
    <div>
      <PageHeader title="新建作品" />
      <WorkForm categories={categories} error={error} />
    </div>
  );
}
