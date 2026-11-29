import { listWorks } from "@/lib/db/content";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(listWorks(), {
    headers: { "Cache-Control": "no-store" },
  });
}
