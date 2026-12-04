import "server-only";
import { z } from "zod";
import { normalizeEmail, serverVar, validEmail } from "./auth";
import { safeNext } from "@/lib/account/next-path";
import { SITE_URL } from "@/lib/seo/site";

export const GOOGLE_COOKIE = "__Host-vta_google";
export const GOOGLE_COOKIE_SECONDS = 600;
const PRODUCTION_ORIGIN = SITE_URL;
const CALLBACK = "/api/auth/google/callback";
const CERTS = "https://www.googleapis.com/oauth2/v3/certs";
const TOKEN = "https://oauth2.googleapis.com/token";
const encoder = new TextEncoder();

export function googleConfig() {
  const id = serverVar("GOOGLE_CLIENT_ID")?.trim();
  const secret = serverVar("GOOGLE_CLIENT_SECRET")?.trim();
  return id && secret ? { id, secret } : null;
}

export function googleOrigin(request: URL) {
  return ["localhost", "127.0.0.1", "[::1]"].includes(request.hostname) ? request.origin : PRODUCTION_ORIGIN;
}

function toBase64Url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Invalid token encoding");
  return Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
}

const random = () => toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
const randomValue = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const modeSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("login") }),
  z.object({ mode: z.literal("link"), userId: z.number().int().positive() }),
]);
const flowSchema = z.object({ state: randomValue, nonce: randomValue, verifier: randomValue, next: z.string(), expires: z.number() })
  .and(modeSchema);
type GoogleFlowMode = z.infer<typeof modeSchema>;

export function makeGoogleFlow(next: string | null, mode: GoogleFlowMode = { mode: "login" }) {
  return { ...mode, state: random(), nonce: random(), verifier: random(), next: safeNext(next), expires: Date.now() + GOOGLE_COOKIE_SECONDS * 1000 };
}

export function readGoogleFlow(cookie: string | undefined, state: string | null) {
  if (!cookie || !state || state.length !== 43) return null;
  try {
    const parsed = flowSchema.safeParse(JSON.parse(cookie));
    if (!parsed.success || parsed.data.state !== state || parsed.data.expires <= Date.now()) return null;
    return { ...parsed.data, next: safeNext(parsed.data.next) };
  } catch { return null; }
}

export async function googleAuthorization(id: string, origin: string, flow: ReturnType<typeof makeGoogleFlow>) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: id, redirect_uri: origin + CALLBACK, response_type: "code", scope: "openid email profile",
    state: flow.state, nonce: flow.nonce, code_challenge_method: "S256", prompt: "select_account",
    code_challenge: toBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(flow.verifier)))),
  }).toString();
  return url;
}

type Jwk = JsonWebKey & { kid: string };
let certCache: { keys: Jwk[]; expires: number } | null = null;

async function googleKeys(kid: string) {
  if (!certCache || certCache.expires <= Date.now() || !certCache.keys.some((key) => key.kid === kid)) {
    const response = await fetch(CERTS, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Google keys unavailable");
    const data = await response.json() as { keys?: Jwk[] };
    if (!Array.isArray(data.keys)) throw new Error("Invalid Google keys");
    const cacheControl = response.headers.get("cache-control") ?? "";
    const maxAge = Number(/(?:^|,)\s*max-age=(\d+)/i.exec(cacheControl)?.[1] ?? 0);
    const age = Number(response.headers.get("age")) || 0;
    const lifetime = /no-store|no-cache/i.test(cacheControl) ? 0 : Math.max(0, maxAge - age);
    certCache = { keys: data.keys, expires: Date.now() + lifetime * 1000 };
  }
  return certCache.keys.find((key) => key.kid === kid && key.kty === "RSA" &&
    (!key.alg || key.alg === "RS256") && (!key.use || key.use === "sig"));
}

export type GoogleIdentity = { sub: string; email: string; name: string; hd?: string };

export async function verifyGoogleToken(token: string, clientId: string, nonce: string): Promise<GoogleIdentity> {
  if (token.length > 16000) throw new Error("Invalid ID token");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid ID token");
  const [header, payload, signature] = parts;
  const decode = (value: string) => JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(fromBase64Url(value)));
  const { alg, kid } = decode(header);
  if (alg !== "RS256" || typeof kid !== "string" || kid.length > 128 || !kid) throw new Error("Invalid ID token header");
  const claims = decode(payload);
  if (!claims || (claims.iss !== "https://accounts.google.com" && claims.iss !== "accounts.google.com") ||
      claims.aud !== clientId || (claims.azp !== undefined && claims.azp !== clientId) ||
      !Number.isSafeInteger(claims.exp) || claims.exp <= Date.now() / 1000 || claims.nonce !== nonce ||
      claims.email_verified !== true || typeof claims.email !== "string" ||
      typeof claims.sub !== "string" || !claims.sub || claims.sub.length > 255) throw new Error("Invalid ID token claims");
  const email = normalizeEmail(claims.email);
  if (!validEmail(email)) throw new Error("Invalid Google email");
  const jwk = await googleKeys(kid);
  if (!jwk) throw new Error("Unknown Google key");
  const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("jwk", jwk, algorithm, false, ["verify"]);
  if (!await crypto.subtle.verify(algorithm, key, fromBase64Url(signature), encoder.encode(header + "." + payload))) {
    throw new Error("Invalid Google signature");
  }
  return {
    sub: claims.sub, email, name: typeof claims.name === "string" ? claims.name.trim().slice(0, 60) : "",
    hd: typeof claims.hd === "string" ? claims.hd : undefined,
  };
}

export async function exchangeGoogleCode(code: string, config: { id: string; secret: string }, origin: string, flow: ReturnType<typeof makeGoogleFlow>) {
  const response = await fetch(TOKEN, {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    body: new URLSearchParams({
      code, client_id: config.id, client_secret: config.secret, redirect_uri: origin + CALLBACK,
      code_verifier: flow.verifier, grant_type: "authorization_code",
    }),
  });
  if (!response.ok) throw new Error("Google exchange failed");
  const { id_token } = await response.json() as { id_token?: unknown };
  if (typeof id_token !== "string") throw new Error("Missing ID token");
  return verifyGoogleToken(id_token, config.id, flow.nonce);
}
