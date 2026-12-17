export function isSessionUsable(
  jwtValid: boolean,
  record: {
    userId: string;
    revokedAt: Date | null;
    expiresAt: Date;
  } | null,
  jwtUserId: string | null,
  now = new Date()
) {
  if (!jwtValid || !record || !jwtUserId) return false;
  if (record.userId !== jwtUserId) return false;
  if (record.revokedAt !== null) return false;
  if (record.expiresAt <= now) return false;
  return true;
}
