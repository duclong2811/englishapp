import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { attemptsThisHour, clientIp, MAX_LOGIN_FAILS_PER_HOUR, recordAttempt, sessionUser, startSession } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { jsonError } from "@/lib/server/api";
import { exchangeGoogleCode, GOOGLE_COOKIE, googleConfig, googleOrigin, readGoogleFlow } from "@/lib/server/google-oauth";
import { linkGoogleUser, resolveGoogleUser } from "@/lib/server/google-user";

export async function GET(request: Request) {
  const config = googleConfig();
  const db = config && await getDb();
  if (!config || !db) return jsonError(404, "Đăng nhập Google chưa được bật.");
  const url = new URL(request.url);
  const origin = googleOrigin(url);
  function redirect(path: string) {
    return NextResponse.redirect(new URL(path, origin), {
      headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
    });
  }
  const jar = await cookies();
  const flow = readGoogleFlow(jar.get(GOOGLE_COOKIE)?.value, url.searchParams.get("state"));
  jar.set(GOOGLE_COOKIE, "", { path: "/", httpOnly: true, secure: true, sameSite: "lax", maxAge: 0 });
  function failure(reason?: string) {
    if (flow?.mode === "link") {
      const query = new URLSearchParams({ google: reason ?? "error" });
      return redirect("/account?" + query.toString());
    }
    const query = new URLSearchParams({ error: "google" });
    if (reason) query.set("reason", reason);
    if (flow && flow.next !== "/") query.set("next", flow.next);
    return redirect("/login?" + query.toString());
  }

  const key = `google:${clientIp(request)}`;
  if (await attemptsThisHour(db, key) >= MAX_LOGIN_FAILS_PER_HOUR) return failure("limit");
  const code = url.searchParams.get("code");
  if (url.origin !== origin || !flow || !code || code.length > 2048 || url.searchParams.has("error")) {
    if (!flow || !url.searchParams.has("error")) await recordAttempt(db, key);
    return failure();
  }

  try {
    if (flow.mode === "link") {
      const user = await sessionUser(db);
      if (user?.id !== flow.userId) return failure("session");
      const identity = await exchangeGoogleCode(code, config, origin, flow);
      const linked = await linkGoogleUser(db, identity, user.id);
      return redirect(linked ? "/account?google=linked" : "/account?google=conflict");
    }
    const identity = await exchangeGoogleCode(code, config, origin, flow);
    const { user, reason } = await resolveGoogleUser(db, identity);
    if (reason === "link") return failure(reason);
    if (!user) {
      await recordAttempt(db, key);
      return failure();
    }
    if (user.status !== "active") {
      await recordAttempt(db, key);
      return failure("locked");
    }
    const active = await db.prepare("UPDATE users SET last_login_at = ? WHERE id = ? AND status = 'active' RETURNING id")
      .bind(new Date().toISOString(), user.id).first();
    if (!active) return failure("locked");
    await startSession(db, user.id);
    return redirect(flow.next);
  } catch {
    await recordAttempt(db, key);
    return failure();
  }
}
