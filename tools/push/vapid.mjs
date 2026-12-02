const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const raw = await crypto.subtle.exportKey("raw", keys.publicKey);
const privateKey = await crypto.subtle.exportKey("jwk", keys.privateKey);
console.log("VAPID_PUBLIC_KEY=" + Buffer.from(raw).toString("base64url"));
console.log("VAPID_PRIVATE_KEY=" + privateKey.d);
console.log("VAPID_SUBJECT=mailto:your-contact@example.com");
