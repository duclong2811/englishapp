import { DatabaseSync } from "node:sqlite";
import { beforeAll, expect, it, vi } from "vitest";
import type { SqlDb, SqlStatement } from "@/lib/server/db";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/auth", () => ({
  getViewer: () => userId === null ? { kind: "guest" } : { kind: "member", user: { id: userId } },
}));

const { ensureSchema, setDbForTests } = await import("@/lib/server/db");
const { GET, PUT } = await import("@/app/api/reminders/route");
const { POST } = await import("@/app/api/progress/route");
const sqlite = new DatabaseSync(":memory:");
function prepare(sql: string, params: unknown[] = []): SqlStatement {
  return {
    bind: (...values) => prepare(sql, values),
    first: async <T>() => (sqlite.prepare(sql).get(...(params as never[])) as T | undefined) ?? null,
    all: async <T>() => ({ results: sqlite.prepare(sql).all(...(params as never[])) as T[] }),
    run: async () => sqlite.prepare(sql).run(...(params as never[])),
  };
}
const db: SqlDb = { prepare };
let userId: number | null = 1;

beforeAll(async () => {
  await ensureSchema(db);
  setDbForTests(db);
});

const get = (site = "same-origin") => new Request("http://localhost/api/reminders", { headers: { "sec-fetch-site": site } });
const settings = { enabled: true, time: "19:45", tz: "Asia/Seoul" };
const put = (body: unknown, site = "same-origin") => new Request("http://localhost/api/reminders", {
  method: "PUT", headers: { "content-type": "application/json", "sec-fetch-site": site }, body: JSON.stringify(body),
});
const sync = (day: string) => new Request("http://localhost/api/progress", {
  method: "POST", body: JSON.stringify({ values: { "habit:v1": JSON.stringify({ days: { [day]: { xp: 10 } }, goal: 20, at: "" }) } }),
});

it("rejects foreign origins, guests, invalid values and oversized settings", async () => {
  expect((await GET(get("cross-site"))).status).toBe(403);
  expect((await PUT(put(settings, "same-site"))).status).toBe(403);
  userId = null;
  expect((await GET(get())).status).toBe(401);
  expect((await PUT(put(settings))).status).toBe(401);
  userId = 1;
  expect((await PUT(put({ ...settings, time: "24:00" }))).status).toBe(400);
  expect((await PUT(put({ ...settings, tz: "Moon/Crater" }))).status).toBe(400);
  expect((await PUT(put({ ...settings, extra: "x".repeat(1200) }))).status).toBe(413);
});

it("keeps settings per account and records the newest activity day across concurrent syncs", async () => {
  expect(await (await GET(get())).json()).toEqual({ enabled: false, time: "20:00", tz: null });
  const results = await Promise.all([POST(sync("2026-11-02")), POST(sync("2026-11-03")), PUT(put(settings))]);
  expect(results.map((res) => res.status)).toEqual([200, 200, 200]);
  expect((await POST(sync("2026-11-01"))).status).toBe(200);
  expect(await (await GET(get())).json()).toEqual(settings);
  const row = sqlite.prepare("SELECT last_active_day FROM reminders WHERE user_id = 1").get();
  expect(row?.last_active_day).toBe("2026-11-03");
  const progress = sqlite.prepare("SELECT value FROM progress WHERE user_id = 1 AND key = 'habit:v1'").get();
  expect(Object.keys(JSON.parse(String(progress?.value)).days)).toEqual(["2026-11-01", "2026-11-02", "2026-11-03"]);
  userId = 2;
  expect(await (await GET(get())).json()).toEqual({ enabled: false, time: "20:00", tz: null });
  userId = 1;
});
