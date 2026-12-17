export function isOwnerEmail(
  userEmail: string | null | undefined,
  ownerEmail: string | null | undefined,
): boolean;

export function isCommandApiEnabled(
  vercelEnv: string | null | undefined,
  nodeEnv: string | null | undefined,
): boolean;

export function isCommandReadApiEnabled(
  vercelEnv: string | null | undefined,
  nodeEnv: string | null | undefined,
): boolean;
