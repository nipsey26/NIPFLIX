-- This migration is prepared only; it has not been applied.

CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED');
CREATE TYPE "MediaProvider" AS ENUM ('BUNNY', 'DIRECT', 'TMDB_METADATA', 'OTHER');
CREATE TYPE "UploadStatus" AS ENUM ('PENDING', 'PROCESSING', 'READY', 'FAILED', 'CANCELLED');
CREATE TYPE "SubscriptionStatus" AS ENUM ('INCOMPLETE', 'TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED', 'PAUSED', 'EXPIRED');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'SUCCEEDED', 'FAILED', 'CANCELED', 'REFUNDED', 'PARTIALLY_REFUNDED');
CREATE TYPE "RefundStatus" AS ENUM ('PENDING', 'SUCCEEDED', 'FAILED', 'CANCELED');
CREATE TYPE "WebhookStatus" AS ENUM ('RECEIVED', 'PROCESSING', 'VERIFIED', 'IGNORED', 'FAILED');

ALTER TABLE "User" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Profile" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'en',
ADD COLUMN "maturityRating" TEXT NOT NULL DEFAULT 'ALL',
ADD COLUMN "autoplay" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "MyList" ADD COLUMN "profileId" TEXT;
ALTER TABLE "WatchProgress" ADD COLUMN "profileId" TEXT,
ADD COLUMN "seasonNumber" INTEGER,
ADD COLUMN "episodeNumber" INTEGER,
ADD COLUMN "duration" INTEGER,
ADD COLUMN "position" INTEGER,
ADD COLUMN "completedAt" TIMESTAMP(3);

-- Existing account-level records remain compatible. Profile-specific callers should
-- populate profileId; account-level uniqueness remains a fallback until profiles are
-- assigned explicitly.
DROP INDEX IF EXISTS "MyList_userId_mediaId_mediaType_key";
DROP INDEX IF EXISTS "WatchProgress_userId_mediaId_mediaType_key";

CREATE UNIQUE INDEX "MyList_userId_profileId_mediaId_mediaType_key"
  ON "MyList"("userId","profileId","mediaId","mediaType");
CREATE UNIQUE INDEX "MyList_userId_mediaId_mediaType_profile_fallback_key"
  ON "MyList"("userId","mediaId","mediaType")
  WHERE "profileId" IS NULL;
CREATE UNIQUE INDEX "WatchProgress_userId_profileId_mediaId_mediaType_seasonNumber_episodeNumber_key"
  ON "WatchProgress"("userId","profileId","mediaId","mediaType","seasonNumber","episodeNumber");
CREATE UNIQUE INDEX "WatchProgress_userId_mediaId_mediaType_episode_fallback_key"
  ON "WatchProgress"("userId","mediaId","mediaType")
  WHERE "profileId" IS NULL AND "seasonNumber" IS NULL AND "episodeNumber" IS NULL;

ALTER TABLE "Movie" ADD COLUMN "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN "releaseDate" TIMESTAMP(3),
ADD COLUMN "runtimeMinutes" INTEGER,
ADD COLUMN "ageRating" TEXT;

UPDATE "Movie"
SET "status" = CASE
  WHEN "published" = true AND "available" = true THEN 'PUBLISHED'
  WHEN "published" = false THEN 'DRAFT'
  ELSE 'UNPUBLISHED'
END;

CREATE TABLE "Genre" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  CONSTRAINT "Genre_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Person" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "tmdbId" TEXT,
  "imageUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Person_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "MovieGenre" (
  "movieId" TEXT NOT NULL,
  "genreId" TEXT NOT NULL,
  CONSTRAINT "MovieGenre_pkey" PRIMARY KEY ("movieId","genreId")
);
CREATE TABLE "MoviePerson" (
  "id" TEXT NOT NULL,
  "movieId" TEXT NOT NULL,
  "personId" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "characterName" TEXT,
  "billingOrder" INTEGER,
  CONSTRAINT "MoviePerson_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TVShow" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "poster" TEXT,
  "backdrop" TEXT,
  "trailerUrl" TEXT,
  "tmdbId" TEXT,
  "category" TEXT,
  "year" INTEGER,
  "ageRating" TEXT,
  "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
  "published" BOOLEAN NOT NULL DEFAULT false,
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TVShow_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "TVShowGenre" (
  "tvShowId" TEXT NOT NULL,
  "genreId" TEXT NOT NULL,
  CONSTRAINT "TVShowGenre_pkey" PRIMARY KEY ("tvShowId","genreId")
);
CREATE TABLE "TVSeason" (
  "id" TEXT NOT NULL,
  "tvShowId" TEXT NOT NULL,
  "seasonNumber" INTEGER NOT NULL,
  "title" TEXT,
  "description" TEXT,
  "poster" TEXT,
  "tmdbId" TEXT,
  "releaseDate" TIMESTAMP(3),
  "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
  "published" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TVSeason_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Episode" (
  "id" TEXT NOT NULL,
  "seasonId" TEXT NOT NULL,
  "episodeNumber" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "artwork" TEXT,
  "runtimeMinutes" INTEGER,
  "releaseDate" TIMESTAMP(3),
  "tmdbId" TEXT,
  "ageRating" TEXT,
  "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
  "published" BOOLEAN NOT NULL DEFAULT false,
  "available" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Episode_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "EpisodePerson" (
  "id" TEXT NOT NULL,
  "episodeId" TEXT NOT NULL,
  "personId" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "characterName" TEXT,
  "billingOrder" INTEGER,
  CONSTRAINT "EpisodePerson_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "MediaUpload" (
  "id" TEXT NOT NULL,
  "provider" "MediaProvider" NOT NULL,
  "providerVideoId" TEXT,
  "providerGuid" TEXT,
  "status" "UploadStatus" NOT NULL DEFAULT 'PENDING',
  "providerStatus" INTEGER,
  "fileName" TEXT,
  "mimeType" TEXT,
  "byteSize" BIGINT,
  "hlsUrl" TEXT,
  "mp4Url" TEXT,
  "thumbnailUrl" TEXT,
  "previewUrl" TEXT,
  "failureReason" TEXT,
  "verifiedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "movieId" TEXT,
  "episodeId" TEXT,
  CONSTRAINT "MediaUpload_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MediaUpload_single_association_check" CHECK (
    ("movieId" IS NOT NULL AND "episodeId" IS NULL)
    OR ("movieId" IS NULL AND "episodeId" IS NOT NULL)
  )
);

-- Preserve existing Bunny media by creating verified MediaUpload records.
INSERT INTO "MediaUpload" (
  "id","provider","providerVideoId","providerGuid","status","providerStatus",
  "hlsUrl","mp4Url","thumbnailUrl","previewUrl","verifiedAt","createdAt","updatedAt","movieId"
)
SELECT
  'legacy-bunny-' || "id",
  'BUNNY',
  COALESCE("bunnyVideoId","bunnyGuid"),
  "bunnyGuid",
  'READY',
  "bunnyStatus",
  "bunnyHlsUrl",
  "bunnyMp4Url",
  "bunnyThumbnail",
  "bunnyPreview",
  CASE WHEN "bunnyStatus" = 4 THEN CURRENT_TIMESTAMP ELSE NULL END,
  "createdAt",
  "updatedAt",
  "id"
FROM "Movie"
WHERE ("bunnyGuid" IS NOT NULL OR "bunnyVideoId" IS NOT NULL)
  AND "bunnyStatus" = 4
ON CONFLICT DO NOTHING;

-- Preserve existing direct/HLS/MP4 media URLs as unverified pending uploads.
INSERT INTO "MediaUpload" (
  "id","provider","providerVideoId","status","hlsUrl","mp4Url",
  "verifiedAt","createdAt","updatedAt","movieId"
)
SELECT
  'legacy-direct-' || "id",
  'DIRECT',
  "id",
  'PENDING',
  NULL,
  NULL,
  NULL,
  "createdAt",
  "updatedAt",
  "id"
FROM "Movie"
WHERE "videoUrl" IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM "MediaUpload"
    WHERE "MediaUpload"."movieId" = "Movie"."id"
      AND "MediaUpload"."status" = 'READY'
  )
ON CONFLICT DO NOTHING;

CREATE TABLE "SubscriptionPlan" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "providerPriceId" TEXT,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "amountMinor" INTEGER NOT NULL,
  "interval" TEXT NOT NULL,
  "trialDays" INTEGER NOT NULL DEFAULT 0,
  "active" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SubscriptionPlan_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Subscription" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "planId" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerCustomerId" TEXT,
  "providerSubscriptionId" TEXT,
  "status" "SubscriptionStatus" NOT NULL DEFAULT 'INCOMPLETE',
  "cancelAtPeriodEnd" BOOLEAN NOT NULL DEFAULT false,
  "canceledAt" TIMESTAMP(3),
  "currentPeriodStart" TIMESTAMP(3),
  "currentPeriodEnd" TIMESTAMP(3),
  "trialEndsAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "PaymentTransaction" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "subscriptionId" TEXT,
  "provider" TEXT NOT NULL,
  "providerPaymentId" TEXT NOT NULL,
  "providerCustomerId" TEXT,
  "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "amountMinor" INTEGER NOT NULL,
  "currency" TEXT NOT NULL,
  "feeMinor" INTEGER,
  "refundedMinor" INTEGER NOT NULL DEFAULT 0,
  "netMinor" INTEGER,
  "paidAt" TIMESTAMP(3),
  "failedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PaymentTransaction_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Refund" (
  "id" TEXT NOT NULL,
  "transactionId" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerRefundId" TEXT NOT NULL,
  "providerPaymentId" TEXT,
  "status" "RefundStatus" NOT NULL DEFAULT 'PENDING',
  "amountMinor" INTEGER NOT NULL,
  "currency" TEXT NOT NULL,
  "reason" TEXT,
  "processedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Refund_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "WebhookEvent" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerEventId" TEXT NOT NULL,
  "status" "WebhookStatus" NOT NULL DEFAULT 'RECEIVED',
  "eventType" TEXT NOT NULL,
  "payloadHash" TEXT NOT NULL,
  "processedAt" TIMESTAMP(3),
  "failureReason" TEXT,
  "processingStartedAt" TIMESTAMP(3),
  "processingExpiresAt" TIMESTAMP(3),
  "processingAttempt" INTEGER NOT NULL DEFAULT 0,
  "processingOwnerToken" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "WebhookEvent_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Session" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL,
  "actorUserId" TEXT,
  "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT,
  "metadata" JSONB,
  "ipAddress" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "SecurityEvent" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "eventType" TEXT NOT NULL,
  "severity" TEXT NOT NULL,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SecurityEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Genre_name_key" ON "Genre"("name");
CREATE UNIQUE INDEX "Genre_slug_key" ON "Genre"("slug");
CREATE UNIQUE INDEX "Person_tmdbId_key" ON "Person"("tmdbId");
CREATE UNIQUE INDEX "MoviePerson_movieId_personId_role_characterName_key" ON "MoviePerson"("movieId","personId","role","characterName");
CREATE UNIQUE INDEX "TVShow_tmdbId_key" ON "TVShow"("tmdbId");
CREATE UNIQUE INDEX "TVSeason_tvShowId_seasonNumber_key" ON "TVSeason"("tvShowId","seasonNumber");
CREATE UNIQUE INDEX "Episode_seasonId_episodeNumber_key" ON "Episode"("seasonId","episodeNumber");
CREATE UNIQUE INDEX "EpisodePerson_episodeId_personId_role_characterName_key" ON "EpisodePerson"("episodeId","personId","role","characterName");
CREATE UNIQUE INDEX "MediaUpload_provider_providerVideoId_key" ON "MediaUpload"("provider","providerVideoId");
CREATE UNIQUE INDEX "SubscriptionPlan_slug_key" ON "SubscriptionPlan"("slug");
CREATE UNIQUE INDEX "Subscription_provider_providerSubscriptionId_key" ON "Subscription"("provider","providerSubscriptionId");
CREATE UNIQUE INDEX "PaymentTransaction_provider_providerPaymentId_key" ON "PaymentTransaction"("provider","providerPaymentId");
CREATE UNIQUE INDEX "Refund_provider_providerRefundId_key" ON "Refund"("provider","providerRefundId");
CREATE UNIQUE INDEX "WebhookEvent_provider_providerEventId_key" ON "WebhookEvent"("provider","providerEventId");
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");
CREATE UNIQUE INDEX "Profile_id_userId_key" ON "Profile"("id","userId");

ALTER TABLE "MyList" ADD CONSTRAINT "MyList_profileId_userId_fkey" FOREIGN KEY ("profileId","userId") REFERENCES "Profile"("id","userId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WatchProgress" ADD CONSTRAINT "WatchProgress_profileId_userId_fkey" FOREIGN KEY ("profileId","userId") REFERENCES "Profile"("id","userId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MovieGenre" ADD CONSTRAINT "MovieGenre_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MovieGenre" ADD CONSTRAINT "MovieGenre_genreId_fkey" FOREIGN KEY ("genreId") REFERENCES "Genre"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MoviePerson" ADD CONSTRAINT "MoviePerson_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MoviePerson" ADD CONSTRAINT "MoviePerson_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TVShowGenre" ADD CONSTRAINT "TVShowGenre_tvShowId_fkey" FOREIGN KEY ("tvShowId") REFERENCES "TVShow"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TVShowGenre" ADD CONSTRAINT "TVShowGenre_genreId_fkey" FOREIGN KEY ("genreId") REFERENCES "Genre"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TVSeason" ADD CONSTRAINT "TVSeason_tvShowId_fkey" FOREIGN KEY ("tvShowId") REFERENCES "TVShow"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Episode" ADD CONSTRAINT "Episode_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "TVSeason"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EpisodePerson" ADD CONSTRAINT "EpisodePerson_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EpisodePerson" ADD CONSTRAINT "EpisodePerson_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MediaUpload" ADD CONSTRAINT "MediaUpload_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MediaUpload" ADD CONSTRAINT "MediaUpload_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PaymentTransaction" ADD CONSTRAINT "PaymentTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PaymentTransaction" ADD CONSTRAINT "PaymentTransaction_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "PaymentTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SecurityEvent" ADD CONSTRAINT "SecurityEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "Profile_userId_idx" ON "Profile"("userId");
CREATE INDEX "MyList_userId_createdAt_idx" ON "MyList"("userId","createdAt");
CREATE INDEX "MyList_profileId_createdAt_idx" ON "MyList"("profileId","createdAt");
CREATE INDEX "WatchProgress_userId_updatedAt_idx" ON "WatchProgress"("userId","updatedAt");
CREATE INDEX "WatchProgress_profileId_updatedAt_idx" ON "WatchProgress"("profileId","updatedAt");
CREATE INDEX "Movie_status_published_available_idx" ON "Movie"("status","published","available");
CREATE INDEX "Movie_featured_createdAt_idx" ON "Movie"("featured","createdAt");
CREATE INDEX "Movie_category_year_idx" ON "Movie"("category","year");
CREATE INDEX "TVSeason_tvShowId_status_idx" ON "TVSeason"("tvShowId","status");
CREATE INDEX "Episode_status_published_available_idx" ON "Episode"("status","published","available");
CREATE INDEX "MediaUpload_movieId_status_idx" ON "MediaUpload"("movieId","status");
CREATE INDEX "MediaUpload_episodeId_status_idx" ON "MediaUpload"("episodeId","status");
CREATE INDEX "Subscription_userId_status_idx" ON "Subscription"("userId","status");
CREATE INDEX "PaymentTransaction_userId_status_idx" ON "PaymentTransaction"("userId","status");
CREATE INDEX "WebhookEvent_status_createdAt_idx" ON "WebhookEvent"("status","createdAt");
CREATE INDEX "Session_userId_revokedAt_idx" ON "Session"("userId","revokedAt");
CREATE INDEX "Person_name_idx" ON "Person"("name");
CREATE INDEX "MovieGenre_genreId_idx" ON "MovieGenre"("genreId");
CREATE INDEX "MoviePerson_personId_idx" ON "MoviePerson"("personId");
CREATE INDEX "TVShowGenre_genreId_idx" ON "TVShowGenre"("genreId");
CREATE INDEX "EpisodePerson_personId_idx" ON "EpisodePerson"("personId");
CREATE INDEX "SubscriptionPlan_active_interval_idx" ON "SubscriptionPlan"("active","interval");
CREATE INDEX "Subscription_provider_providerSubscriptionId_idx" ON "Subscription"("provider","providerSubscriptionId");
CREATE INDEX "Subscription_status_currentPeriodEnd_idx" ON "Subscription"("status","currentPeriodEnd");
CREATE INDEX "PaymentTransaction_subscriptionId_status_idx" ON "PaymentTransaction"("subscriptionId","status");
CREATE INDEX "Refund_transactionId_status_idx" ON "Refund"("transactionId","status");
CREATE INDEX "Refund_status_createdAt_idx" ON "Refund"("status","createdAt");
CREATE INDEX "AuditLog_actorUserId_createdAt_idx" ON "AuditLog"("actorUserId","createdAt");
CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType","entityId");
CREATE INDEX "AuditLog_action_createdAt_idx" ON "AuditLog"("action","createdAt");
CREATE INDEX "SecurityEvent_userId_createdAt_idx" ON "SecurityEvent"("userId","createdAt");
CREATE INDEX "SecurityEvent_eventType_createdAt_idx" ON "SecurityEvent"("eventType","createdAt");
CREATE INDEX "SecurityEvent_severity_createdAt_idx" ON "SecurityEvent"("severity","createdAt");
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

CREATE OR REPLACE FUNCTION claim_webhook_event(
  p_provider TEXT,
  p_provider_event_id TEXT,
  p_lease_seconds INTEGER,
  p_owner_token TEXT
)
RETURNS BOOLEAN LANGUAGE plpgsql AS $$
DECLARE
  claimed BOOLEAN;
BEGIN
  UPDATE "WebhookEvent"
  SET "status" = 'PROCESSING',
      "processingAttempt" = "processingAttempt" + 1,
      "processingStartedAt" = CURRENT_TIMESTAMP,
      "processingExpiresAt" = CURRENT_TIMESTAMP + make_interval(secs => p_lease_seconds),
      "processingOwnerToken" = p_owner_token,
      "updatedAt" = CURRENT_TIMESTAMP
  WHERE "provider" = p_provider
    AND "providerEventId" = p_provider_event_id
    AND (
      "status" = 'RECEIVED'
      OR "status" = 'FAILED'
      OR (
        "status" = 'PROCESSING'
        AND (
          "processingExpiresAt" IS NULL
          OR "processingExpiresAt" <= CURRENT_TIMESTAMP
        )
      )
    );

  GET DIAGNOSTICS claimed = ROW_COUNT;
  RETURN claimed > 0;
END;
$$;

CREATE OR REPLACE FUNCTION complete_webhook_event(
  p_provider TEXT,
  p_provider_event_id TEXT,
  p_owner_token TEXT
)
RETURNS BOOLEAN LANGUAGE plpgsql AS $$
DECLARE
  completed BOOLEAN;
BEGIN
  UPDATE "WebhookEvent"
  SET "status" = 'VERIFIED',
      "processedAt" = CURRENT_TIMESTAMP,
      "failureReason" = NULL,
      "processingOwnerToken" = NULL,
      "updatedAt" = CURRENT_TIMESTAMP
  WHERE "provider" = p_provider
    AND "providerEventId" = p_provider_event_id
    AND "status" = 'PROCESSING'
    AND "processingOwnerToken" = p_owner_token
    AND ("processingExpiresAt" IS NULL OR "processingExpiresAt" > CURRENT_TIMESTAMP);

  GET DIAGNOSTICS completed = ROW_COUNT;
  RETURN completed > 0;
END;
$$;

CREATE OR REPLACE FUNCTION fail_webhook_event(
  p_provider TEXT,
  p_provider_event_id TEXT,
  p_owner_token TEXT,
  p_failure_reason TEXT
)
RETURNS BOOLEAN LANGUAGE plpgsql AS $$
DECLARE
  failed BOOLEAN;
BEGIN
  UPDATE "WebhookEvent"
  SET "status" = 'FAILED',
      "failureReason" = LEFT(p_failure_reason, 500),
      "processingOwnerToken" = NULL,
      "updatedAt" = CURRENT_TIMESTAMP
  WHERE "provider" = p_provider
    AND "providerEventId" = p_provider_event_id
    AND "status" = 'PROCESSING'
    AND "processingOwnerToken" = p_owner_token
    AND ("processingExpiresAt" IS NULL OR "processingExpiresAt" > CURRENT_TIMESTAMP);

  GET DIAGNOSTICS failed = ROW_COUNT;
  RETURN failed > 0;
END;
$$;

CREATE OR REPLACE FUNCTION validate_movie_verified_media()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."published" = true OR NEW."available" = true THEN
    IF NOT EXISTS (
      SELECT 1
      FROM "MediaUpload"
      WHERE "MediaUpload"."movieId" = NEW."id"
        AND "MediaUpload"."status" = 'READY'
        AND "MediaUpload"."verifiedAt" IS NOT NULL
    ) THEN
      RAISE EXCEPTION 'verified MediaUpload required before publishing or making a movie available';
    END IF;

    IF NEW."bunnyGuid" IS NOT NULL
      AND NEW."bunnyStatus" <> 4 THEN
      RAISE EXCEPTION 'Bunny media must have status 4 before publishing';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION recalculate_payment_refunds_for(p_payment_id TEXT)
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
  payment_amount BIGINT;
  successful_refunds BIGINT;
BEGIN
  SELECT "amountMinor" INTO payment_amount
  FROM "PaymentTransaction"
  WHERE "id" = p_payment_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  SELECT COALESCE(SUM("amountMinor"), 0) INTO successful_refunds
  FROM "Refund"
  WHERE "transactionId" = p_payment_id
    AND "status" = 'SUCCEEDED';

  UPDATE "PaymentTransaction"
  SET "refundedMinor" = successful_refunds,
      "status" =
        CASE
          WHEN successful_refunds = 0 THEN
            CASE
              WHEN "PaymentTransaction"."status" IN ('REFUNDED','PARTIALLY_REFUNDED')
                THEN 'SUCCEEDED'::"PaymentStatus"
              ELSE "PaymentTransaction"."status"
            END
          WHEN successful_refunds = payment_amount THEN 'REFUNDED'::"PaymentStatus"
          ELSE 'PARTIALLY_REFUNDED'::"PaymentStatus"
        END,
      "updatedAt" = CURRENT_TIMESTAMP
  WHERE "id" = p_payment_id;
END;
$$;

CREATE OR REPLACE FUNCTION recalculate_payment_refunds()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD."transactionId" IS DISTINCT FROM NEW."transactionId" THEN
    PERFORM recalculate_payment_refunds_for(OLD."transactionId");
  END IF;

  IF TG_OP = 'DELETE' THEN
    PERFORM recalculate_payment_refunds_for(OLD."transactionId");
  ELSE
    PERFORM recalculate_payment_refunds_for(NEW."transactionId");
  END IF;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS "Payment_refund_recalculate_trigger" ON "Refund";
CREATE TRIGGER "Payment_refund_recalculate_trigger"
AFTER INSERT OR UPDATE OR DELETE ON "Refund"
FOR EACH ROW EXECUTE FUNCTION recalculate_payment_refunds();

DROP TRIGGER IF EXISTS "Movie_verified_media_trigger" ON "Movie";
CREATE TRIGGER "Movie_verified_media_trigger"
BEFORE INSERT OR UPDATE OF "published","available","bunnyGuid","bunnyStatus"
ON "Movie"
FOR EACH ROW EXECUTE FUNCTION validate_movie_verified_media();

CREATE OR REPLACE FUNCTION validate_media_upload_publish_state()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD."movieId" IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM "MediaUpload"
        WHERE "MediaUpload"."movieId" = OLD."movieId"
          AND "MediaUpload"."status" = 'READY'
          AND "MediaUpload"."verifiedAt" IS NOT NULL
      ) THEN
      UPDATE "Movie"
      SET "published" = false,
          "available" = false,
          "status" = 'UNPUBLISHED',
          "updatedAt" = CURRENT_TIMESTAMP
      WHERE "id" = OLD."movieId";
    END IF;
  ELSIF TG_OP = 'UPDATE' AND OLD."movieId" IS DISTINCT FROM NEW."movieId" THEN
    IF OLD."movieId" IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM "MediaUpload"
        WHERE "MediaUpload"."movieId" = OLD."movieId"
          AND "MediaUpload"."status" = 'READY'
          AND "MediaUpload"."verifiedAt" IS NOT NULL
      ) THEN
      UPDATE "Movie"
      SET "published" = false,
          "available" = false,
          "status" = 'UNPUBLISHED',
          "updatedAt" = CURRENT_TIMESTAMP
      WHERE "id" = OLD."movieId";
    END IF;
  ELSE
    IF NEW."status" IS DISTINCT FROM 'READY'
      OR NEW."verifiedAt" IS NULL
      OR NEW."movieId" IS NULL THEN
      IF NEW."movieId" IS NOT NULL
        AND NOT EXISTS (
          SELECT 1 FROM "MediaUpload"
          WHERE "MediaUpload"."movieId" = NEW."movieId"
            AND "MediaUpload"."status" = 'READY'
            AND "MediaUpload"."verifiedAt" IS NOT NULL
        ) THEN
        UPDATE "Movie"
        SET "published" = false,
            "available" = false,
            "status" = 'UNPUBLISHED',
            "updatedAt" = CURRENT_TIMESTAMP
        WHERE "id" = NEW."movieId";
      END IF;
    END IF;
  END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "MediaUpload_publish_state_trigger" ON "MediaUpload";
CREATE TRIGGER "MediaUpload_publish_state_trigger"
AFTER INSERT OR UPDATE OF "status","verifiedAt","movieId","episodeId"
ON "MediaUpload"
FOR EACH ROW EXECUTE FUNCTION validate_media_upload_publish_state();

DROP TRIGGER IF EXISTS "MediaUpload_delete_publish_state_trigger" ON "MediaUpload";
CREATE TRIGGER "MediaUpload_delete_publish_state_trigger"
AFTER DELETE ON "MediaUpload"
FOR EACH ROW EXECUTE FUNCTION validate_media_upload_publish_state();

ALTER TABLE "TVSeason"
  ADD CONSTRAINT "TVSeason_seasonNumber_check" CHECK ("seasonNumber" >= 0);
ALTER TABLE "Episode"
  ADD CONSTRAINT "Episode_episodeNumber_check" CHECK ("episodeNumber" >= 1);
ALTER TABLE "SubscriptionPlan"
  ADD CONSTRAINT "SubscriptionPlan_amountMinor_check" CHECK ("amountMinor" >= 0),
  ADD CONSTRAINT "SubscriptionPlan_trialDays_check" CHECK ("trialDays" >= 0);
ALTER TABLE "PaymentTransaction"
  ADD CONSTRAINT "PaymentTransaction_amountMinor_check" CHECK ("amountMinor" >= 0),
  ADD CONSTRAINT "PaymentTransaction_refundedMinor_check" CHECK ("refundedMinor" >= 0);
ALTER TABLE "Refund"
  ADD CONSTRAINT "Refund_amountMinor_check" CHECK ("amountMinor" >= 0);

CREATE OR REPLACE FUNCTION enforce_refund_integrity()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  payment "PaymentTransaction"%ROWTYPE;
  successful_refunds BIGINT;
BEGIN
  SELECT * INTO payment
  FROM "PaymentTransaction"
  WHERE "id" = NEW."transactionId"
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'refund transaction does not exist';
  END IF;

  IF NEW."provider" <> payment."provider"
    OR NEW."currency" <> payment."currency" THEN
    RAISE EXCEPTION 'refund provider and currency must match the payment';
  END IF;

  IF NEW."providerPaymentId" IS NOT NULL
    AND NEW."providerPaymentId" <> payment."providerPaymentId" THEN
    RAISE EXCEPTION 'refund provider payment ID does not match the payment';
  END IF;

  IF NEW."status" = 'SUCCEEDED' THEN
    SELECT COALESCE(SUM("amountMinor"), 0) INTO successful_refunds
    FROM "Refund"
    WHERE "transactionId" = NEW."transactionId"
      AND "status" = 'SUCCEEDED'
      AND ("id" <> NEW."id" OR TG_OP = 'INSERT');

    successful_refunds := successful_refunds + NEW."amountMinor";
    IF successful_refunds > payment."amountMinor" THEN
      RAISE EXCEPTION 'cumulative successful refunds exceed payment amount';
    END IF;

    UPDATE "PaymentTransaction"
    SET "refundedMinor" = successful_refunds,
        "status" =
          CASE
            WHEN successful_refunds = payment."amountMinor"
              THEN 'REFUNDED'::"PaymentStatus"
            ELSE 'PARTIALLY_REFUNDED'::"PaymentStatus"
          END,
        "updatedAt" = CURRENT_TIMESTAMP
    WHERE "id" = payment."id";
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "Refund_integrity_trigger" ON "Refund";
CREATE TRIGGER "Refund_integrity_trigger"
BEFORE INSERT OR UPDATE OF "transactionId","provider","providerPaymentId","status","amountMinor","currency"
ON "Refund"
FOR EACH ROW EXECUTE FUNCTION enforce_refund_integrity();

-- Existing records without a verified provider source must remain unpublished.
UPDATE "Movie"
SET "available" = false,
    "published" = false,
    "status" = 'DRAFT'
WHERE "published" = true
  AND NOT (
    ("bunnyStatus" = 4 AND "bunnyGuid" IS NOT NULL)
    OR EXISTS (
      SELECT 1
      FROM "MediaUpload"
      WHERE "MediaUpload"."movieId" = "Movie"."id"
        AND "MediaUpload"."status" = 'READY'
        AND "MediaUpload"."verifiedAt" IS NOT NULL
    )
  );

ALTER TABLE "Movie"
  ADD CONSTRAINT "Movie_publishing_source_check" CHECK (
    ("published" = false)
    OR ("available" = true)
  );
