import { listCategories } from "@/lib/db/content";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(listCategories(), {
    headers: { "Cache-Control": "no-store" },
  });
}
