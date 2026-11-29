import { getWorks } from "@/lib/mayekun";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getWorks(), {
    headers: { "Cache-Control": "no-store" },
  });
}
