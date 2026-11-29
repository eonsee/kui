import { getArticles } from "@/lib/mayekun";

export const dynamic = "force-dynamic";

export async function GET() {
  const articles = await getArticles();
  return Response.json(
    articles.filter((article) => article.status !== 0),
    { headers: { "Cache-Control": "no-store" } },
  );
}
