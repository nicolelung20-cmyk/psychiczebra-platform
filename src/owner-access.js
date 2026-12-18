export function isOwnerEmail(userEmail, configuredOwnerEmail) {
  const user = typeof userEmail === "string" ? userEmail.trim().toLowerCase() : "";
  const owner = typeof configuredOwnerEmail === "string" ? configuredOwnerEmail.trim().toLowerCase() : "";
  return Boolean(user && owner && user === owner);
}
