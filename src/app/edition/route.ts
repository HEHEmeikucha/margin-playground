import type { NextRequest } from "next/server";
import { editionCookie, localizedPath } from "@/lib/locale";

export function GET(request: NextRequest) {
  const locale = request.cookies.get(editionCookie)?.value === "en" ? "en" : "zh-CN";
  return new Response(null, {
    status: 307,
    headers: { Location: localizedPath(locale, "/"), "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" }
  });
}
