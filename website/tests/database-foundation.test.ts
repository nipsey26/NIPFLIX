import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { validateRefund } from "../app/lib/financial-integrity";
import { canClaimWebhook, claimWebhookLease } from "../app/lib/webhook-claim";
import { isSessionUsable } from "../app/lib/session-policy";
import { canPublishMovie, hasVerifiedBunnySource } from "../app/lib/media-security";
import { profileBelongsToUser } from "../app/lib/media-security";

const websiteRoot = path.resolve(import.meta.dirname, "..");

test("Prisma schema includes all Phase 3 model groups", async () => {
  const schema = await readFile(
    path.join(websiteRoot, "prisma", "schema.prisma"),
    "utf8"
  );

  for (const model of [
    "model User",
    "model Profile",
    "model WatchProgress",
    "model Movie",
    "model TVShow",
    "model TVSeason",
    "model Episode",
    "model MediaUpload",
    "model SubscriptionPlan",
    "model Subscription",
    "model PaymentTransaction",
    "model Refund",
    "model WebhookEvent",
    "model Session",
    "model AuditLog",
    "model SecurityEvent",
  ]) {
    assert.equal(schema.includes(model), true, `${model} is missing`);
  }

  assert.equal(
    schema.includes("@@unique([provider, providerEventId])"),
    true,
    "Webhook events need provider/event uniqueness"
  );
  assert.equal(
    /tokenHash\s+String\s+@unique/.test(schema),
    true,
    "Sessions need a unique token hash"
  );
});

test("Prepared migration has no live-database execution markers", async () => {
  const migration = await readFile(
    path.join(
      websiteRoot,
      "prisma",
      "migrations",
      "20261217000000_phase3_database_foundation",
      "migration.sql"
    ),
    "utf8"
  );

  assert.equal(migration.includes("NOT NOT NULL"), false);
  assert.equal(migration.includes("DROP DATABASE"), false);
  assert.equal(migration.includes("DROP SCHEMA"), false);
  assert.equal(
    migration.includes('CREATE UNIQUE INDEX "WebhookEvent_provider_providerEventId_key"'),
    true
  );
  assert.equal(
    migration.includes('"MediaUpload_single_association_check"'),
    true
  );
  assert.equal(
    migration.includes("legacy-bunny-"),
    true,
    "Existing Bunny records must be backfilled"
  );
  assert.equal(
    migration.includes("legacy-direct-"),
    true,
    "Existing direct URLs must be backfilled"
  );
  assert.equal(
    migration.includes("DROP INDEX IF EXISTS"),
    true,
    "Old account-only watchlist/progress constraints must be replaced"
  );
  assert.equal(
    migration.includes('"profileId"'),
    true,
    "Profile-specific relationships must be present"
  );
});

test("legacy direct URL is not sufficient verification", () => {
  assert.equal(
    canPublishMovie({
      bunnyGuid: null,
      bunnyStatus: null,
      bunnyHlsUrl: null,
      videoUrl: "https://example.com/movie.mp4",
    } as never),
    false
  );
  assert.equal(
    hasVerifiedBunnySource({
      bunnyGuid: "guid",
      bunnyStatus: 4,
      bunnyHlsUrl: "https://cdn.example/playlist.m3u8",
    }),
    true
  );
});

test("session policy rejects revoked, expired, or mismatched sessions", () => {
  const now = new Date("2026-12-17T12:00:00Z");
  const valid = {
    userId: "user-a",
    revokedAt: null,
    expiresAt: new Date("2026-12-17T13:00:00Z"),
  };
  assert.equal(isSessionUsable(true, valid, "user-a", now), true);
  assert.equal(
    isSessionUsable(true, { ...valid, revokedAt: now }, "user-a", now),
    false
  );
  assert.equal(
    isSessionUsable(true, { ...valid, userId: "user-b" }, "user-a", now),
    false
  );
  assert.equal(
    isSessionUsable(true, { ...valid, expiresAt: now }, "user-a", now),
    false
  );
});

test("refund integrity rejects mismatch and cumulative over-refund", () => {
  const payment = {
    provider: "stripe",
    currency: "USD",
    amountMinor: 1000,
    providerPaymentId: "pi_123",
    refundedMinor: 800,
  };
  assert.equal(
    validateRefund(payment, {
      provider: "paypal",
      currency: "USD",
      amountMinor: 100,
      providerPaymentId: "pi_123",
    }),
    "Refund provider must match payment provider"
  );
  assert.equal(
    validateRefund(payment, {
      provider: "stripe",
      currency: "EUR",
      amountMinor: 100,
      providerPaymentId: "pi_123",
    }),
    "Refund currency must match payment currency"
  );
  assert.equal(
    validateRefund(payment, {
      provider: "stripe",
      currency: "USD",
      amountMinor: 300,
      providerPaymentId: "pi_123",
    }),
    "Cumulative successful refunds exceed payment amount"
  );
});

test("webhook claim permits only received, failed, or expired processing leases", () => {
  const now = 1_000_000;
  assert.equal(
    canClaimWebhook(
      { status: "RECEIVED", processingExpiresAt: null },
      now
    ),
    true
  );
  assert.equal(
    canClaimWebhook(
      { status: "PROCESSING", processingExpiresAt: now - 1 },
      now
    ),
    true
  );
  assert.equal(
    canClaimWebhook(
      { status: "PROCESSING", processingExpiresAt: now + 1 },
      now
    ),
    false
  );
  assert.equal(
    canClaimWebhook(
      { status: "VERIFIED", processingExpiresAt: null },
      now
    ),
    false
  );
});

test("concurrent webhook deliveries have only one claimant", () => {
  const webhook = {
    status: "RECEIVED" as const,
    processingExpiresAt: null,
  };
  assert.equal(claimWebhookLease(webhook, 1000, 5000), true);
  assert.equal(claimWebhookLease(webhook, 1001, 5000), false);
  assert.equal(
    claimWebhookLease(webhook, 6001, 5000),
    true,
    "Expired leases must permit recovery"
  );
});

test("migration defines media invalidation and webhook lease ownership", async () => {
  const migration = await readFile(
    path.join(
      websiteRoot,
      "prisma",
      "migrations",
      "20261217000000_phase3_database_foundation",
      "migration.sql"
    ),
    "utf8"
  );

  assert.equal(
    migration.includes('DROP TRIGGER IF EXISTS "MediaUpload_delete_publish_state_trigger"'),
    true
  );
  assert.equal(
    migration.includes('AFTER DELETE ON "MediaUpload"'),
    true
  );
  assert.equal(
    migration.includes('"processingOwnerToken"'),
    true
  );
  assert.equal(
    migration.includes("complete_webhook_event"),
    true
  );
  assert.equal(
    migration.includes("fail_webhook_event"),
    true
  );
});

test("application routes do not bypass authenticated-session verification", async () => {
  const appRoot = path.join(websiteRoot, "app");
  const routeFiles = [
    "api/me/route.ts",
    "api/my-list/route.ts",
    "api/remove-list/route.ts",
  ];

  for (const relativeFile of routeFiles) {
    const source = await readFile(path.join(appRoot, relativeFile), "utf8");
    assert.equal(
      source.includes("verifySession("),
      false,
      `${relativeFile} bypasses centralized session verification`
    );
  }
});

test("migration places trigger definitions after trigger functions", async () => {
  const migration = await readFile(
    path.join(
      websiteRoot,
      "prisma",
      "migrations",
      "20261217000000_phase3_database_foundation",
      "migration.sql"
    ),
    "utf8"
  );

  const refundFunction = migration.indexOf(
    "CREATE OR REPLACE FUNCTION enforce_refund_integrity"
  );
  const refundTrigger = migration.indexOf(
    'CREATE TRIGGER "Refund_integrity_trigger"'
  );
  assert.equal(refundFunction >= 0 && refundTrigger > refundFunction, true);

  const mediaFunction = migration.indexOf(
    "CREATE OR REPLACE FUNCTION validate_media_upload_publish_state"
  );
  const mediaTrigger = migration.indexOf(
    'CREATE TRIGGER "MediaUpload_publish_state_trigger"'
  );
  assert.equal(mediaFunction >= 0 && mediaTrigger > mediaFunction, true);

  const webhookFunction = migration.indexOf(
    "CREATE OR REPLACE FUNCTION claim_webhook_event"
  );
  const completeWebhookFunction = migration.indexOf(
    "CREATE OR REPLACE FUNCTION complete_webhook_event"
  );
  assert.equal(
    webhookFunction >= 0 && completeWebhookFunction > webhookFunction,
    true
  );
});

test("profile ownership prevents cross-account profile access", () => {
  assert.equal(profileBelongsToUser({ userId: "user-a" }, "user-a"), true);
  assert.equal(profileBelongsToUser({ userId: "user-b" }, "user-a"), false);
});
