import { prisma } from "@/app/lib/prisma";
import { createHash, randomUUID } from "node:crypto";

export async function claimWebhook(
  provider: string,
  providerEventId: string,
  payload: unknown,
  leaseSeconds = 300
) {
  const ownerToken = randomUUID();
  const payloadHash = createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");

  await prisma.webhookEvent.upsert({
    where: {
      provider_providerEventId: { provider, providerEventId },
    },
    update: {},
    create: {
      provider,
      providerEventId,
      eventType: typeof (payload as { type?: unknown })?.type === "string"
        ? (payload as { type: string }).type
        : "unknown",
      payloadHash,
    },
  });

  const result = await prisma.$queryRaw<Array<{ claim_webhook_event: boolean }>>`
    SELECT claim_webhook_event(
      ${provider},
      ${providerEventId},
      ${leaseSeconds},
      ${ownerToken}
    ) AS claim_webhook_event
  `;

  return {
    claimed: result[0]?.claim_webhook_event === true,
    ownerToken,
  };
}

export async function completeWebhook(
  provider: string,
  providerEventId: string,
  ownerToken: string
) {
  const result = await prisma.$queryRaw<Array<{ complete_webhook_event: boolean }>>`
    SELECT complete_webhook_event(
      ${provider},
      ${providerEventId},
      ${ownerToken}
    ) AS complete_webhook_event
  `;
  return result[0]?.complete_webhook_event === true;
}

export async function failWebhook(
  provider: string,
  providerEventId: string,
  ownerToken: string,
  failureReason: string
) {
  const result = await prisma.$queryRaw<Array<{ fail_webhook_event: boolean }>>`
    SELECT fail_webhook_event(
      ${provider},
      ${providerEventId},
      ${ownerToken},
      ${failureReason.slice(0, 500)}
    ) AS fail_webhook_event
  `;
  return result[0]?.fail_webhook_event === true;
}
