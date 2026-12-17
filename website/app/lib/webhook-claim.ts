export type ClaimableWebhook = {
  status: "RECEIVED" | "PROCESSING" | "VERIFIED" | "IGNORED" | "FAILED";
  processingExpiresAt: number | null;
};

export function canClaimWebhook(
  webhook: ClaimableWebhook,
  now = Date.now()
): boolean {
  if (webhook.status === "RECEIVED" || webhook.status === "FAILED") {
    return true;
  }
  if (webhook.status === "PROCESSING") {
    return (
      webhook.processingExpiresAt === null ||
      webhook.processingExpiresAt <= now
    );
  }
  return false;
}

export function claimWebhookLease(
  webhook: ClaimableWebhook,
  now = Date.now(),
  leaseMs = 300_000
): boolean {
  if (!canClaimWebhook(webhook, now)) return false;
  webhook.status = "PROCESSING";
  webhook.processingExpiresAt = now + leaseMs;
  return true;
}
