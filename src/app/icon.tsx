import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";
export const revalidate = 86400;
export const runtime = "nodejs";

const avatarUrl = "https://www.mayekun.com/my.jpg";

async function getAvatarDataUrl() {
  try {
    const response = await fetch(avatarUrl, {
      next: { revalidate: 86400 },
    });
    if (!response.ok) return null;

    const type = response.headers.get("content-type") || "image/jpeg";
    const buffer = Buffer.from(await response.arrayBuffer());
    return `data:${type};base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function Icon() {
  const avatar = await getAvatarDataUrl();

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          background: "#16120d",
        }}
      >
        {avatar ? (
          <img
            src={avatar}
            alt=""
            width={64}
            height={64}
            style={{
              width: "64px",
              height: "64px",
              objectFit: "cover",
            }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              width: "100%",
              height: "100%",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #f2c46d, #c9822f)",
              color: "#16120d",
              fontSize: 42,
              fontFamily: "serif",
            }}
          >
            O
          </div>
        )}
      </div>
    ),
    { ...size },
  );
}
