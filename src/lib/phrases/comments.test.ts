import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SqlDb, SqlStatement } from "@/lib/server/db";

vi.mock("server-only", () => ({}));

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
}));

function sqliteDb(): SqlDb {
  const db = new DatabaseSync(":memory:");
  const statement = (sql: string, values: unknown[] = []): SqlStatement => ({
    bind: (...v) => statement(sql, v),
    first: async <T,>() => (db.prepare(sql).get(...(values as never[])) as T | undefined) ?? null,
    all: async <T,>() => ({ results: db.prepare(sql).all(...(values as never[])) as T[] }),
    run: async () => db.prepare(sql).run(...(values as never[])),
  });
  return { prepare: (sql) => statement(sql) };
}

const { setDbForTests } = await import("@/lib/server/db");
const { getPhrases } = await import(".");
const { displayName, hasLink } = await import("./comments");
const register = await import("@/app/api/auth/register/route");
const login = await import("@/app/api/auth/login/route");
const logout = await import("@/app/api/auth/logout/route");
const comments = await import("@/app/api/phrases/comments/route");
const one = await import("@/app/api/phrases/comments/[id]/route");
const admin = await import("@/app/api/admin/phrase-comments/route");
const moderate = await import("@/app/api/admin/phrase-comments/[id]/route");

const phrase = getPhrases()[0].id;
const req = (url: string, method = "GET", body?: unknown) =>
  new Request(`http://x${url}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { "cf-connecting-ip": "1.2.3.4", "content-type": "application/json" },
  });
const params = (id: number) => ({ params: Promise.resolve({ id: String(id) }) });
const as = async (email: string) => {
  await logout.POST(req("/x", "POST", {}));
  const r = await login.POST(req("/x", "POST", { email, password: "password1" }));
  if (r.status !== 200) await register.POST(req("/x", "POST", { email, password: "password1", name: email.split("@")[0] }));
};
const post = async (body: string, parentId?: number) => {
  const res = await comments.POST(req("/api/phrases/comments", "POST", { phraseId: phrase, body, parentId }));
  return { status: res.status, comment: ((await res.json()) as { comment?: { id: number; status: string; name: string; editor: number } }).comment };
};
const list = async () =>
  ((await (await comments.GET(req(`/api/phrases/comments?phrase=${phrase}`))).json()) as { comments: { id: number; body: string; status: string; mine: boolean; name: string }[] }).comments;
const approve = (id: number) => moderate.PATCH(req("/x", "PATCH", { status: "approved" }), params(id));

beforeEach(() => {
  jar.clear();
  setDbForTests(sqliteDb());
  vi.stubEnv("ADMIN_EMAILS", "boss@example.com");
});

describe("comment rules", () => {
  it("spots links and hides e-mails in names", () => {
    expect(hasLink("xem ở https://abc.vn nhé")).toBe(true);
    expect(hasLink("vào shopxyz.com mua")).toBe(true);
    expect(hasLink("mail me at lan@gmail.com")).toBe(true);
    expect(hasLink("I'm late. Sorry, it's 9 a.m. now.")).toBe(false);
    expect(displayName("lan@example.com", false)).toBe("Người học");
    expect(displayName("  Nguyễn   Lan ", false)).toBe("Nguyễn Lan");
    expect(displayName("Lan", true)).toBe("Ban biên soạn");
  });
});

describe("Tra câu comments", () => {
  it("keeps a new learner's comments pending until three are approved", async () => {
    await as("lan@example.com");
    expect((await post("Có link https://spam.vn")).status).toBe(400);
    const ids: number[] = [];
    for (let i = 1; i <= 3; i++) {
      const r = await post(`Câu hỏi số ${i}`);
      expect(r.comment?.status).toBe("pending");
      ids.push(r.comment!.id);
    }
    expect((await list()).map((c) => c.status)).toEqual(["pending", "pending", "pending"]);

    await as("minh@example.com");
    expect(await list()).toEqual([]);

    await as("boss@example.com");
    expect((await (await admin.GET(req("/api/admin/phrase-comments"))).json()).comments).toHaveLength(3);
    for (const id of ids) expect((await approve(id)).status).toBe(200);
    const editorReply = await post("Ban biên soạn trả lời", ids[0]);
    expect(editorReply.comment).toMatchObject({ status: "approved", editor: 1, name: "Ban biên soạn" });

    await as("lan@example.com");
    expect((await post("Giờ hiện ngay")).comment?.status).toBe("approved");
    expect((await post("Trả lời trả lời", editorReply.comment!.id)).status).toBe(400);

    await as("minh@example.com");
    const seen = await list();
    expect(seen.map((c) => c.body)).toEqual(["Câu hỏi số 1", "Câu hỏi số 2", "Câu hỏi số 3", "Ban biên soạn trả lời", "Giờ hiện ngay"]);
    expect(seen[0].name).toBe("lan");
  });

  it("hides a reported comment until an admin keeps it", async () => {
    await as("boss@example.com");
    await as("lan@example.com");
    const { comment } = await post("Một bình luận");
    await as("boss@example.com");
    await approve(comment!.id);

    await as("minh@example.com");
    await one.POST(req("/x", "POST", {}), params(comment!.id));
    expect(await list()).toEqual([]);

    await as("boss@example.com");
    const queue = await (await admin.GET(req("/api/admin/phrase-comments?status=reported"))).json();
    expect(queue.comments.map((c: { id: number }) => c.id)).toEqual([comment!.id]);
    await approve(comment!.id);

    // Kept: one more report does not hide it again.
    await as("hoa@example.com");
    await one.POST(req("/x", "POST", {}), params(comment!.id));
    expect((await list()).map((c) => c.status)).toEqual(["approved"]);
  });

  it("lets authors delete their own comment with its replies", async () => {
    await as("boss@example.com");
    const parent = (await post("Gốc")).comment!;
    await post("Trả lời", parent.id);
    expect((await one.DELETE(req("/x", "DELETE"), params(parent.id))).status).toBe(200);
    expect(await list()).toEqual([]);
    await as("lan@example.com");
    const mine = (await post("Của Lan")).comment!;
    await as("minh@example.com");
    expect((await one.DELETE(req("/x", "DELETE"), params(mine.id))).status).toBe(404);
  });
});
