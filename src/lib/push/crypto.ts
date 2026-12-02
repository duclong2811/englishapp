const encoder = new TextEncoder();
const MAX_MESSAGE_BYTES = 3993;

export function encodeBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeBase64(value: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Invalid base64url");
  return Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0));
}

function concat(...parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

export type Subscription = { endpoint: string; p256dh: string; auth: string };
export type PushEnv = { VAPID_PUBLIC_KEY?: string; VAPID_PRIVATE_KEY?: string; VAPID_SUBJECT?: string };
export type Vapid = { publicKey: string; privateKey: string; subject: string };

export function vapidConfig(env: PushEnv): Vapid | null {
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, VAPID_SUBJECT: subject } = env;
  if (!publicKey || !privateKey || !subject) return null;
  try {
    const key = decodeBase64(publicKey);
    const url = new URL(subject);
    return key.length === 65 && key[0] === 4 && decodeBase64(privateKey).length === 32 &&
      (url.protocol === "mailto:" || url.protocol === "https:")
      ? { publicKey, privateKey, subject } : null;
  } catch { return null; }
}

/** Only browser push relays can receive our outbound requests, never arbitrary user URLs. */
export function validEndpoint(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port || url.hash || url.pathname === "/") return false;
    const host = url.hostname;
    return host === "fcm.googleapis.com" || host === "updates.push.services.mozilla.com" ||
      host === "web.push.apple.com" || host.endsWith(".web.push.apple.com") ||
      host.endsWith(".notify.windows.com");
  } catch { return false; }
}

export async function validSubscription(subscription: Subscription) {
  if (!validEndpoint(subscription.endpoint)) return false;
  try {
    const publicKey = decodeBase64(subscription.p256dh);
    if (publicKey.length !== 65 || publicKey[0] !== 4 || decodeBase64(subscription.auth).length !== 16) return false;
    await crypto.subtle.importKey("raw", publicKey, { name: "ECDH", namedCurve: "P-256" }, false, []);
    return true;
  } catch { return false; }
}

async function hkdf(secret: Uint8Array<ArrayBuffer>, salt: Uint8Array<ArrayBuffer>, info: Uint8Array<ArrayBuffer>, bytes: number) {
  const key = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, bytes * 8));
}

/** RFC 8291, one final aes128gcm record. The signing key is separate from ECDH. */
export async function encryptMessage(subscription: Subscription, plaintext: Uint8Array<ArrayBuffer>) {
  if (plaintext.length > MAX_MESSAGE_BYTES) throw new Error("Push payload too large");
  const clientPublic = decodeBase64(subscription.p256dh);
  const auth = decodeBase64(subscription.auth);
  const recipient = await crypto.subtle.importKey("raw", clientPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const sender = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const senderPublic = new Uint8Array(await crypto.subtle.exportKey("raw", sender.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: recipient }, sender.privateKey, 256));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const ikm = await hkdf(shared, auth, concat(encoder.encode("WebPush: info\0"), clientPublic, senderPublic), 32);
  const [cek, nonce] = await Promise.all([
    hkdf(ikm, salt, encoder.encode("Content-Encoding: aes128gcm\0"), 16),
    hkdf(ikm, salt, encoder.encode("Content-Encoding: nonce\0"), 12),
  ]);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, concat(plaintext, Uint8Array.of(2))));
  return concat(salt, Uint8Array.of(0, 0, 16, 0, senderPublic.length), senderPublic, ciphertext);
}

export async function vapidAuthorization(config: Vapid, endpoint: string, now = Date.now()) {
  const publicKey = decodeBase64(config.publicKey);
  const key = await crypto.subtle.importKey("jwk", {
    kty: "EC", crv: "P-256",
    x: encodeBase64(publicKey.subarray(1, 33)), y: encodeBase64(publicKey.subarray(33)), d: config.privateKey,
  }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const header = encodeBase64(encoder.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = encodeBase64(encoder.encode(JSON.stringify({
    aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: config.subject,
  })));
  const token = `${header}.${claims}`;
  const signature = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, encoder.encode(token)));
  return `vapid t=${token}.${encodeBase64(signature)}, k=${config.publicKey}`;
}

export async function sendPush(config: Vapid, subscription: Subscription, message: unknown, ttl: number) {
  if (!validEndpoint(subscription.endpoint)) return 410;
  const [body, authorization] = await Promise.all([
    encryptMessage(subscription, encoder.encode(JSON.stringify(message))), vapidAuthorization(config, subscription.endpoint),
  ]);
  const response = await fetch(subscription.endpoint, {
    method: "POST", body, redirect: "error", signal: AbortSignal.timeout(8000),
    headers: { Authorization: authorization, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(ttl) },
  });
  await response.body?.cancel();
  return response.status;
}
