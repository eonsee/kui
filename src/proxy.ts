import { NextResponse, type NextRequest } from "next/server";
import { USE_REMOTE_API } from "@/lib/content-source";

export function proxy(request: NextRequest) {
  if (USE_REMOTE_API && request.nextUrl.pathname.startsWith("/admin")) {
    return new NextResponse(
      "后台暂未启用。\n\n当前部署使用 mayekun.com 的原有接口；内置后台需要部署到带持久磁盘的 Node 服务器后才能使用。\n",
      {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
