import { listArticles } from "@/lib/db/content";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    listArticles().filter((article) => article.status !== 0),
    { headers: { "Cache-Control": "no-store" } },
  );
}
