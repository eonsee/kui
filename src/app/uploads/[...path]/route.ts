import fs from "node:fs/promises";
import path from "node:path";
import { contentTypeFor, UPLOAD_DIR } from "@/lib/uploads";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: parts } = await context.params;
  const base = path.resolve(UPLOAD_DIR);
  const target = path.resolve(base, ...parts);

  if (!target.startsWith(base + path.sep)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await fs.readFile(target);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": contentTypeFor(target),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
