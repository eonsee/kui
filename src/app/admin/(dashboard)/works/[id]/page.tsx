import { notFound } from "next/navigation";
import { WorkForm } from "../work-form";
import { PageHeader } from "../../../components";
import { getWork, listCategories } from "@/lib/db/content";

export default async function EditWorkPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const work = getWork(Number(id));

  if (!work) notFound();

  const categories = listCategories().filter((category) => category.type === 2);

  return (
    <div>
      <PageHeader title="编辑作品" description={`#${work.id}`} />
      <WorkForm work={work} categories={categories} error={error} />
    </div>
  );
}
