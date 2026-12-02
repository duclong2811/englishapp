import { DatabaseSync } from "node:sqlite";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import type { SqlDb, SqlStatement } from "./db";

vi.mock("server-only", () => ({}));
const jar = new Map<string, { value: string }>();
const setCookie = vi.fn((name: string, value: string, options: { maxAge?: number }) => {
  if (options?.maxAge === 0) jar.delete(name);
  else jar.set(name, { value });
});
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (key: string) => jar.get(key), set: setCookie }) }));

const { setDbForTests } = await import("./db");
const { GOOGLE_COOKIE, makeGoogleFlow, verifyGoogleToken } = await import("./google-oauth");
const { GET: start } = await import("@/app/api/auth/google/route");
const { GET: callback } = await import("@/app/api/auth/google/callback/route");
const { POST: login } = await import("@/app/api/auth/login/route");
const { POST: password } = await import("@/app/api/auth/password/route");
const { hashPassword, SESSION_COOKIE, startSession } = await import("./auth");

const sqlite = new DatabaseSync(":memory:");
function statement(sql: string, args: unknown[] = []): SqlStatement {
  return {
    bind: (...values) => statement(sql, values),
    first: async <T>() => (sqlite.prepare(sql).get(...(args as never[])) as T | undefined) ?? null,
    all: async <T>() => ({ results: sqlite.prepare(sql).all(...(args as never[])) as T[] }),
    run: async () => sqlite.prepare(sql).run(...(args as never[])),
  };
}
const db: SqlDb = { prepare: statement };
const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256", modulusLength: 2048, publicExponent: Uint8Array.of(1, 0, 1) };
const pair = await crypto.subtle.generateKey(algorithm, true, ["sign", "verify"]);
const jwk = { ...await crypto.subtle.exportKey("jwk", pair.publicKey), kid: "fixture", alg: "RS256" };
const base64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
const origin = "http://localhost:3000";
const client = "test.apps.googleusercontent.invalid";

async function signedToken(overrides: Record<string, unknown> = {}, badSignature = false) {
  const nonce = JSON.parse(jar.get(GOOGLE_COOKIE)?.value ?? "{}").nonce ?? "unit";
  const signatureBase = base64({ alg: "RS256", kid: jwk.kid }) + "." + base64({
    iss: "https://accounts.google.com", exp: Math.floor(Date.now() / 1000) + 600, aud: client, nonce,
    sub: "example-sub", email: "New@Gmail.com", email_verified: true, name: "Lan", ...overrides,
  });
  const signature = Buffer.from(await crypto.subtle.sign(algorithm, pair.privateKey, new TextEncoder().encode(signatureBase)));
  if (badSignature) signature[0] ^= 1;
  return signatureBase + "." + signature.toString("base64url");
}

let token: string;
const provider = vi.fn(async (url: string, init?: RequestInit) => {
  if (url.endsWith("/certs")) return Response.json({ keys: [jwk] }, { headers: { "cache-control": "public, max-age=600" } });
  expect(url).toBe("https://oauth2.googleapis.com/token");
  expect((init?.body as URLSearchParams).get("redirect_uri")).toBe(origin + "/api/auth/google/callback");
  expect((init?.body as URLSearchParams).get("code_verifier")).toMatch(/^[A-Za-z0-9_-]{43}$/);
  return Response.json({ id_token: token });
});

beforeAll(() => {
  setDbForTests(db);
  vi.stubEnv("GOOGLE_CLIENT_ID", client);
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "synthetic-test-secret");
  vi.stubGlobal("fetch", provider);
});
afterAll(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  setDbForTests(undefined);
  sqlite.close();
});

function request(path: string, data?: Record<string, string>) {
  return new Request(origin + path, data ? {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data),
  } : undefined);
}

it("validates the signature, audience, expiry, verified email, nonce and caches Google keys", async () => {
  expect((await verifyGoogleToken(await signedToken(), client, "unit")).email).toBe("new@gmail.com");
  await expect(verifyGoogleToken(await signedToken({}, true), client, "unit")).rejects.toThrow("signature");
  for (const claims of [{ aud: "wrong" }, { exp: 1 }, { email_verified: false }, { nonce: "wrong" }, { iss: "https://other.invalid" }]) {
    await expect(verifyGoogleToken(await signedToken(claims), client, "unit")).rejects.toThrow("claims");
  }
  expect(provider.mock.calls.filter(([url]) => url.endsWith("/certs"))).toHaveLength(1);
});

async function begin(next = "/account", mode = "login") {
  const response = await start(request("/api/auth/google?" + new URLSearchParams({ next, mode })));
  const google = new URL(response.headers.get("location")!);
  expect(google.searchParams.get("code_challenge_method")).toBe("S256");
  expect(google.searchParams.get("redirect_uri")).toBe(origin + "/api/auth/google/callback");
  return google.searchParams.get("state")!;
}

it("consumes state, stops mismatches before exchange, and blocks external next paths", async () => {
  const previous = provider.mock.calls.length;
  await begin("//outside.invalid");
  const wrong = await callback(request("/api/auth/google/callback?state=wrong&code=demo"));
  expect(new URL(wrong.headers.get("location")!).searchParams.get("error")).toBe("google");
  expect(jar.has(GOOGLE_COOKIE)).toBe(false);
  expect(provider.mock.calls).toHaveLength(previous);
  for (const next of ["//outside.invalid", "/\\outside.invalid", "/%2foutside.invalid", "https://outside.invalid", "/.//outside.invalid"]) {
    expect(makeGoogleFlow(next).next).toBe("/");
  }
  expect(makeGoogleFlow("/lessons?level=A1#today").next).toBe("/lessons?level=A1#today");
  expect(setCookie).toHaveBeenCalledWith(GOOGLE_COOKIE, expect.any(String), expect.objectContaining({
    httpOnly: true, secure: true, sameSite: "lax", maxAge: 600,
  }));
});

async function signIn(claims: Record<string, unknown>, next = "/account") {
  jar.delete(SESSION_COOKIE);
  const state = await begin(next);
  return complete(state, claims);
}

async function complete(state: string, claims: Record<string, unknown>) {
  token = await signedToken(claims);
  return callback(request("/api/auth/google/callback?" + new URLSearchParams({ state, code: "demo" })));
}

function addAccount(email: string) {
  return Number(sqlite.prepare("INSERT INTO users (email, password_hash, password_salt, created_at) VALUES (?, '', '', ?) RETURNING id")
    .get(email, "2026-01-01")?.id);
}

it.each([
  ["workspace@team.example", "TEAM.EXAMPLE", true],
  ["wrong@team.example", "other.example", false],
  ["external@outlook.com", undefined, false],
] as const)("only auto-links an existing %s account when Google is authoritative", async (email, hd, allowed) => {
  const id = addAccount(email);
  const response = await signIn({ email, hd, sub: email });
  expect(response.headers.get("location")).toBe(allowed ? origin + "/account" : origin + "/login?error=google&reason=link&next=%2Faccount");
  expect(jar.has(SESSION_COOKIE)).toBe(allowed);
  expect(sqlite.prepare("SELECT user_id FROM user_identities WHERE subject = ?").get(email)?.user_id).toBe(allowed ? id : undefined);
});

it("links a different Google email to the initiating user and rejects a reused sub", async () => {
  const first = addAccount("first@example.com");
  const second = addAccount("second@example.com");
  jar.delete(SESSION_COOKIE);
  expect((await start(request("/api/auth/google?mode=link"))).headers.get("location")).toBe(origin + "/login?next=/account");
  await startSession(db, first);
  const claims = { email: "external@outlook.com", sub: "explicit" };
  const state = await begin("/lessons", "link");
  const session = jar.get(SESSION_COOKIE);
  expect(JSON.parse(jar.get(GOOGLE_COOKIE)!.value)).toMatchObject({ userId: first, mode: "link" });
  expect((await complete(state, claims)).headers.get("location")).toBe(origin + "/account?google=linked");
  expect(jar.get(SESSION_COOKIE)).toEqual(session);
  expect(sqlite.prepare("SELECT user_id FROM user_identities WHERE subject = 'explicit'").get()?.user_id).toBe(first);
  expect(sqlite.prepare("SELECT email FROM users WHERE id = ?").get(first)?.email).toBe("first@example.com");
  await startSession(db, second);
  expect((await complete(await begin("/account", "link"), claims)).headers.get("location")).toBe(origin + "/account?google=conflict");
  const pending = await begin("/account", "link");
  await startSession(db, first);
  expect((await complete(pending, { ...claims, sub: "switched" })).headers.get("location")).toBe(origin + "/account?google=session");
  expect(sqlite.prepare("SELECT user_id FROM user_identities WHERE subject = 'switched'").get()).toBeUndefined();
});

it("grants an allowlisted role only for authoritative Google addresses", async () => {
  const gmail = "admin@gmail.com";
  const workspace = "admin@team.example";
  const external = "admin@outlook.com";
  vi.stubEnv("ADMIN_EMAILS", [gmail, workspace, external].join(","));
  try {
    for (const [email, hd, role] of [[gmail, undefined, "admin"], [workspace, "team.example", "admin"], [external, undefined, "member"]]) {
      expect((await signIn({ email, hd, sub: email })).headers.get("location")).toBe(origin + "/account");
      expect(sqlite.prepare("SELECT role FROM users WHERE email = ?").get(email!)?.role).toBe(role);
    }
    expect((await signIn({ email: external, sub: external })).headers.get("location")).toBe(origin + "/account");
    expect((await password(request("/api/auth/password", { next: "member-password" }))).status).toBe(200);
    const signedIn = await login(request("/api/auth/login", { email: external, password: "member-password" }));
    expect((await signedIn.json()).kind).toBe("member");
  } finally {
    vi.stubEnv("ADMIN_EMAILS", "");
  }
});

it("links normalized email to the same account, prefers sub after the email changes, and refuses locked users", async () => {
  const saved = await hashPassword("old-password");
  const put = sqlite.prepare("INSERT INTO users (email,password_hash,password_salt,status,created_at) VALUES (?,?,?,?,?) RETURNING id");
  const old = put.get("known@gmail.com", saved.hash, saved.salt, "active", "2026-01-01");
  put.get("locked@gmail.com", saved.hash, saved.salt, "locked", "2026-01-01");
  const linked = await signIn({ sub: "known", email: "Known@Gmail.com" }, "/lessons");
  expect(linked.headers.get("location")).toBe(origin + "/lessons");
  expect(sqlite.prepare("SELECT user_id FROM user_identities WHERE subject = 'known'").get()?.user_id).toBe(old?.id);
  expect(jar.has(SESSION_COOKIE)).toBe(true);
  const changed = await signIn({ sub: "known", email: "updated@gmail.com" });
  expect(changed.headers.get("location")).toBe(origin + "/account");
  expect(sqlite.prepare("SELECT id FROM users WHERE email = 'updated@gmail.com'").get()).toBeUndefined();
  const locked = await signIn({ sub: "locked", email: "locked@gmail.com" });
  expect(new URL(locked.headers.get("location")!).searchParams.get("reason")).toBe("locked");
  expect(jar.has(SESSION_COOKIE)).toBe(false);
});

it("creates a Google-only account, rejects its empty password, and permits setting the first password", async () => {
  const created = await signIn({}, "//outside.invalid");
  expect(new URL(created.headers.get("location")!).origin).toBe(origin);
  expect(new URL(created.headers.get("location")!).pathname).toBe("/");
  const user = sqlite.prepare("SELECT name,password_hash,password_salt FROM users WHERE email = 'new@gmail.com'").get();
  expect(user).toEqual({ name: "Lan", password_hash: "", password_salt: "" });
  expect((await login(request("/api/auth/login", { email: "new@gmail.com", password: "" }))).status).toBe(401);
  expect((await password(request("/api/auth/password", { next: "new-password" }))).status).toBe(200);
  expect((await login(request("/api/auth/login", { email: "new@gmail.com", password: "new-password" }))).status).toBe(200);
});

it("hides both Google routes when credentials are absent", async () => {
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "");
  expect((await start(request("/api/auth/google"))).status).toBe(404);
  expect((await callback(request("/api/auth/google/callback"))).status).toBe(404);
});
