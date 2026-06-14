ALTER TABLE "MediaAsset"
ADD COLUMN "relayObjectPath" TEXT,
ADD COLUMN "relaySizeBytes" BIGINT,
ADD COLUMN "relayStatus" TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN "relayError" TEXT,
ADD COLUMN "relayReadyAt" TIMESTAMP(3);

CREATE INDEX "MediaAsset_relayStatus_idx" ON "MediaAsset"("relayStatus");
