import { listArticles } from "@/lib/db/content";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(listArticles(), {
    headers: { "Cache-Control": "no-store" },
  });
}
