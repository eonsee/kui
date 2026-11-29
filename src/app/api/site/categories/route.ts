import { getCategories } from "@/lib/mayekun";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getCategories(), {
    headers: { "Cache-Control": "no-store" },
  });
}
