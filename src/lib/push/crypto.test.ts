import { createDecipheriv, createECDH, hkdfSync, verify } from "node:crypto";
import { expect, it } from "vitest";
import { encodeBase64, encryptMessage, validEndpoint, validSubscription, vapidAuthorization, vapidConfig } from "./crypto";

it("encrypts a single RFC 8291 record that another implementation can decrypt", async () => {
  const client = createECDH("prime256v1");
  const publicKey = client.generateKeys();
  const auth = Buffer.alloc(16, 4);
  const subscription = { endpoint: "https://fcm.googleapis.com/fcm/send/example", p256dh: encodeBase64(publicKey), auth: encodeBase64(auth) };
  expect(await validSubscription(subscription)).toBe(true);
  const text = new TextEncoder().encode("Thẻ đến hạn ôn");
  const body = Buffer.from(await encryptMessage(subscription, text));
  expect(body.readUInt32BE(16)).toBe(4096);
  const sender = body.subarray(21, 21 + body[20]);
  const encrypted = body.subarray(21 + body[20]);
  const shared = client.computeSecret(sender);
  const context = Buffer.concat([Buffer.from("WebPush: info\0"), publicKey, sender]);
  const ikm = Buffer.from(hkdfSync("sha256", shared, auth, context, 32));
  const salt = body.subarray(0, 16);
  const key = Buffer.from(hkdfSync("sha256", ikm, salt, "Content-Encoding: aes128gcm\0", 16));
  const nonce = Buffer.from(hkdfSync("sha256", ikm, salt, "Content-Encoding: nonce\0", 12));
  const decipher = createDecipheriv("aes-128-gcm", key, nonce);
  decipher.setAuthTag(encrypted.subarray(-16));
  expect(Buffer.concat([decipher.update(encrypted.subarray(0, -16)), decipher.final()])).toEqual(Buffer.concat([text, Buffer.of(2)]));
  await expect(encryptMessage(subscription, new Uint8Array(3994))).rejects.toThrow("too large");
});

it("signs a raw P-256 VAPID token for this relay origin and a bounded lifetime", async () => {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  const publicKey = encodeBase64(new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)));
  const config = vapidConfig({ VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: jwk.d, VAPID_SUBJECT: "mailto:test@example.invalid" });
  expect(config).not.toBeNull();
  expect(vapidConfig({ VAPID_PUBLIC_KEY: publicKey })).toBeNull();
  const now = Date.UTC(2026, 8, 1);
  const header = await vapidAuthorization(config!, "https://fcm.googleapis.com/fcm/send/example", now);
  const token = header.match(/^vapid t=([^,]+), k=/)![1];
  const [first, second, signature] = token.split(".");
  expect(JSON.parse(Buffer.from(second, "base64url").toString())).toEqual({
    aud: "https://fcm.googleapis.com", exp: now / 1000 + 43_200, sub: "mailto:test@example.invalid",
  });
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  expect(verify("sha256", Buffer.from(`${first}.${second}`),
    { key: publicJwk as import("node:crypto").JsonWebKey, format: "jwk", dsaEncoding: "ieee-p1363" }, Buffer.from(signature, "base64url"))).toBe(true);
});

it("allows browser relays and rejects arbitrary destinations or credentials", () => {
  expect(validEndpoint("https://web.push.apple.com/Q")).toBe(true);
  expect(validEndpoint("https://wns2-am3p.notify.windows.com/w/?token=abc")).toBe(true);
  expect(validEndpoint("https://updates.push.services.mozilla.com/wpush/v2/attempt")).toBe(true);
  expect(validEndpoint("https://fcm.googleapis.com.attacker.invalid/push")).toBe(false);
  expect(validEndpoint("https://fcm.googleapis.com@localhost/push")).toBe(false);
  expect(validEndpoint("https://a@fcm.googleapis.com/push")).toBe(false);
  expect(validEndpoint("https://fcm.googleapis.com:8080/push")).toBe(false);
});
