import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/db";
import { sessionUser } from "@/lib/server/auth";
import { fromOtherSite, jsonError } from "@/lib/server/api";
import { GOOGLE_COOKIE, GOOGLE_COOKIE_SECONDS, googleAuthorization, googleConfig, googleOrigin, makeGoogleFlow } from "@/lib/server/google-oauth";

export async function GET(request: Request) {
  const config = googleConfig();
  const db = config && await getDb();
  if (!config || !db) return jsonError(404, "Đăng nhập Google chưa được bật.");
  const url = new URL(request.url);
  const origin = googleOrigin(url);
  const linking = url.searchParams.get("mode") === "link";
  if (url.origin !== origin) {
    if (linking) return jsonError(403, "Hãy liên kết Google trên trang chính.");
    return NextResponse.redirect(new URL(url.pathname + url.search, origin));
  }
  if (linking && fromOtherSite(request)) return jsonError(403, "Không thể bắt đầu liên kết từ trang khác.");
  const user = linking ? await sessionUser(db) : null;
  if (linking && !user) return NextResponse.redirect(new URL("/login?next=/account", origin));
  const flow = user
    ? makeGoogleFlow("/account", { mode: "link", userId: user.id })
    : makeGoogleFlow(url.searchParams.get("next"));
  (await cookies()).set(GOOGLE_COOKIE, JSON.stringify(flow), {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: GOOGLE_COOKIE_SECONDS,
  });
  return NextResponse.redirect(await googleAuthorization(config.id, origin, flow), {
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
