import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Validate Stripe-Signature headers. Stripe may send multiple v1 signatures
 * during secret rotation; accept any matching v1 while enforcing one fresh t.
 */
export function isValidStripeWebhookSignature(signature, body, secret, now = Date.now()) {
  if (typeof signature !== "string" || typeof body !== "string" || typeof secret !== "string" || !secret) {
    return false;
  }

  const fields = signature.split(",").map((part) => {
    const separator = part.indexOf("=");
    if (separator <= 0) return null;
    return [part.slice(0, separator).trim(), part.slice(separator + 1).trim()];
  });

  if (fields.some((field) => field === null)) return false;
  const timestamps = fields.filter(([key]) => key === "t").map(([, value]) => value);
  const signatures = fields.filter(([key]) => key === "v1").map(([, value]) => value);
  if (timestamps.length !== 1 || signatures.length === 0) return false;

  const timestamp = timestamps[0];
  if (!/^\d+$/.test(timestamp)) return false;
  const timestampSeconds = Number(timestamp);
  if (!Number.isSafeInteger(timestampSeconds) || Math.abs(now / 1000 - timestampSeconds) > 300) return false;

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`, "utf8")
    .digest();

  return signatures.some((candidate) => {
    if (!/^[a-f0-9]{64}$/i.test(candidate)) return false;
    const received = Buffer.from(candidate, "hex");
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}
