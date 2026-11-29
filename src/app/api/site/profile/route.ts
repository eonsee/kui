import { getProfile } from "@/lib/mayekun";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getProfile(), {
    headers: { "Cache-Control": "no-store" },
  });
}
