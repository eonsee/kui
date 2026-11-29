import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";

export const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "data", "uploads");

const MAX_BYTES = 15 * 1024 * 1024;

const MIME_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const EXT_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

export function contentTypeFor(fileName: string): string {
  return (
    EXT_MIME[path.extname(fileName).toLowerCase()] ||
    "application/octet-stream"
  );
}

function extensionForMime(mime: string): string | null {
  return MIME_EXT[mime.trim().toLowerCase()] ?? null;
}

function writeUpload(buffer: Buffer, ext: string, prefix: string): string {
  const name = `${prefix}-${Date.now()}-${randomBytes(5).toString("hex")}${ext}`;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buffer);
  return `/uploads/${name}`;
}

export async function saveUpload(file: File): Promise<string> {
  const ext = extensionForMime(file.type);
  if (!ext) {
    throw new Error("仅支持 PNG / JPG / WEBP / GIF / AVIF 图片");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("图片不能超过 15MB");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  return writeUpload(buffer, ext, "up");
}

export async function saveRemoteImage(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(20_000),
      redirect: "follow",
    });
    if (!response.ok) return null;

    const mime = (response.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    const ext = extensionForMime(mime);
    if (!ext) return null;

    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length === 0 || buffer.length > MAX_BYTES) return null;

    return writeUpload(buffer, ext, "import");
  } catch {
    return null;
  }
}
