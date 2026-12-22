import { createHmac } from "node:crypto";

export function createServiceRoleToken(secret, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (typeof secret !== "string" || secret.length < 32) {
    throw new Error("A valid Supabase JWT signing secret is required.");
  }
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "HS256", typ: "JWT" });
  const payload = encode({
    iss: "supabase",
    aud: "authenticated",
    role: "service_role",
    iat: nowSeconds,
    exp: nowSeconds + 300,
  });
  const signature = createHmac("sha256", secret)
    .update(header + "." + payload)
    .digest("base64url");
  return header + "." + payload + "." + signature;
}
