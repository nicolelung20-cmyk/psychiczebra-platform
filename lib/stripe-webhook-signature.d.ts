export function isValidStripeWebhookSignature(
  signature: string | null,
  body: string,
  secret: string,
  now?: number,
): boolean;
