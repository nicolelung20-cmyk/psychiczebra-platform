export function isOwnerEmail(userEmail, ownerEmail) {
  if (typeof userEmail !== "string" || typeof ownerEmail !== "string") return false;
  const user = userEmail.trim().toLowerCase();
  const owner = ownerEmail.trim().toLowerCase();
  return Boolean(user && owner && user === owner);
}

export function isCommandApiEnabled(vercelEnv, nodeEnv) {
  if (vercelEnv === "production") return true;
  return nodeEnv === "development" && (vercelEnv == null || vercelEnv === "development");
}

// Preview deployments may read owner-scoped data for the authenticated owner.
// Mutating command dispatch continues to use isCommandApiEnabled and remains
// disabled on Preview to prevent preview builds from triggering shared agents.
export function isCommandReadApiEnabled(vercelEnv, nodeEnv) {
  if (vercelEnv === "production" || vercelEnv === "preview") return true;
  return nodeEnv === "development" && (vercelEnv == null || vercelEnv === "development");
}
