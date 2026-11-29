import { getProfileRow } from "@/lib/db/content";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(getProfileRow(), {
    headers: { "Cache-Control": "no-store" },
  });
}
