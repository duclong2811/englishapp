import { DatabaseSync } from "node:sqlite";
import { expect, it, vi } from "vitest";
import type { SqlDb, SqlStatement } from "@/lib/server/db";
import { readSaved, type SavedState } from "@/lib/saved-decks";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/api", () => ({
  fromOtherSite: () => false,
  json: (body: unknown) => Response.json(body),
  jsonError: (status: number, error: string) => Response.json({ error }, { status }),
  needUser: () => ({ db, user: { id: 1 } }),
}));

const { ensureSchema } = await import("@/lib/server/db");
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

function update(id: string) {
  const at = "2026-12-01T00:00:00.000Z";
  const state: SavedState = { decks: { default: {
    id: "default", name: "Đã lưu", at,
    items: { [`word:${id}`]: { at, card: { kind: "word", id, headword: id, meaning: "nghĩa", ipa: null, note: "", example: null } } },
  } } };
  return { "saved:v1": JSON.stringify(state) };
}

const request = (values: Record<string, string>) =>
  new Request("http://localhost/api/progress", { method: "POST", body: JSON.stringify({ values }) });

it("stores both additions even when two progress requests start with the same server state", async () => {
  await ensureSchema(db);
  const responses = await Promise.all([POST(request(update("tea"))), POST(request(update("coffee")))]);
  expect(responses.map((response) => response.status)).toEqual([200, 200]);
  const { values } = await (await POST(request({}))).json();
  expect(Object.keys(readSaved(values["saved:v1"]).decks.default.items)).toEqual(["word:coffee", "word:tea"]);
});
