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
const register = await import("@/app/api/auth/register/route");
const logout = await import("@/app/api/auth/logout/route");
const posts = await import("@/app/api/phrases/posts/route");
const admin = await import("@/app/api/admin/phrases/route");
const review = await import("@/app/api/admin/phrases/[id]/route");

const req = (url: string, method = "GET", body?: unknown) =>
  new Request(`http://x${url}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { "cf-connecting-ip": "1.2.3.4", "content-type": "application/json" },
  });
const params = (id: number) => ({ params: Promise.resolve({ id: String(id) }) });
const signUp = (email: string) => register.POST(req("/api/auth/register", "POST", { email, password: "password1" }));
const signOut = () => logout.POST(req("/api/auth/logout", "POST", {}));
const read = async (res: Response) => (await res.json()) as { posts: { id: number; body: string; answer: string; status?: string }[] };

beforeEach(() => {
  jar.clear();
  setDbForTests(sqliteDb());
  vi.stubEnv("ADMIN_EMAILS", "boss@example.com");
});

describe("Tra câu posts", () => {
  const phraseId = getPhrases()[0].id;

  it("is off without a database and needs sign-in to post", async () => {
    setDbForTests(null);
    expect(await (await posts.GET(req("/api/phrases/posts"))).json()).toEqual({ enabled: false, posts: [] });
    setDbForTests(sqliteDb());
    expect((await posts.POST(req("/api/phrases/posts", "POST", { kind: "question", body: "Cạn ly" }))).status).toBe(401);
  });

  it("keeps posts hidden until an admin approves them", async () => {
    await signUp("lan@example.com");
    expect((await posts.POST(req("/api/phrases/posts", "POST", { kind: "question", body: "Cạn ly", note: "Khi nâng ly" }))).status).toBe(201);
    expect((await posts.POST(req("/api/phrases/posts", "POST", { kind: "suggestion", phraseId, body: "Hey, how's life?" }))).status).toBe(201);
    expect((await posts.POST(req("/api/phrases/posts", "POST", { kind: "suggestion", phraseId: "khong-co-cau-nay", body: "Hi" }))).status).toBe(404);
    expect((await read(await posts.GET(req("/api/phrases/posts?mine=1")))).posts.map((p) => p.status)).toEqual(["pending", "pending"]);
    expect((await read(await posts.GET(req("/api/phrases/posts")))).posts).toEqual([]);
    expect((await admin.GET(req("/api/admin/phrases"))).status).toBe(403);

    await signOut();
    await signUp("boss@example.com");
    const queue = await read(await admin.GET(req("/api/admin/phrases")));
    expect(queue.posts.map((p) => p.body)).toEqual(["Cạn ly", "Hey, how's life?"]);
    const [question, suggestion] = queue.posts;

    expect((await review.PATCH(req("/x", "PATCH", { status: "approved" }), params(question.id))).status).toBe(400);
    expect((await review.PATCH(req("/x", "PATCH", { status: "approved", answer: "*Cheers!*" }), params(question.id))).status).toBe(200);
    expect((await review.PATCH(req("/x", "PATCH", { status: "approved" }), params(suggestion.id))).status).toBe(200);

    expect((await read(await posts.GET(req("/api/phrases/posts")))).posts.map((p) => p.answer)).toEqual(["*Cheers!*"]);
    expect((await read(await posts.GET(req(`/api/phrases/posts?phrase=${phraseId}`)))).posts.map((p) => p.body)).toEqual(["Hey, how's life?"]);
  });

  it("limits each learner to ten posts a day", async () => {
    await signUp("minh@example.com");
    for (let i = 0; i < 10; i++) {
      expect((await posts.POST(req("/api/phrases/posts", "POST", { kind: "question", body: `Câu số ${i}` }))).status).toBe(201);
    }
    expect((await posts.POST(req("/api/phrases/posts", "POST", { kind: "question", body: "Thêm nữa" }))).status).toBe(429);
  });
});
