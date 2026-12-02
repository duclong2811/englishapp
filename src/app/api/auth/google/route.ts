import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/db";
import { jsonError } from "@/lib/server/api";
import { GOOGLE_COOKIE, GOOGLE_COOKIE_SECONDS, googleAuthorization, googleConfig, googleOrigin, makeGoogleFlow } from "@/lib/server/google-oauth";

export async function GET(request: Request) {
  const config = googleConfig();
  if (!config || !await getDb()) return jsonError(404, "Đăng nhập Google chưa được bật.");
  const url = new URL(request.url);
  const origin = googleOrigin(url);
  if (url.origin !== origin) return NextResponse.redirect(new URL(url.pathname + url.search, origin));
  const flow = makeGoogleFlow(url.searchParams.get("next"));
  (await cookies()).set(GOOGLE_COOKIE, JSON.stringify(flow), {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: GOOGLE_COOKIE_SECONDS,
  });
  return NextResponse.redirect(await googleAuthorization(config.id, origin, flow), {
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
