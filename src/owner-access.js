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
