ALTER TABLE "MediaAsset"
ADD COLUMN "playMp4ObjectKey" TEXT,
ADD COLUMN "playMp4SizeBytes" BIGINT,
ADD COLUMN "videoCodec" TEXT,
ADD COLUMN "audioCodec" TEXT,
ADD COLUMN "width" INTEGER,
ADD COLUMN "height" INTEGER,
ADD COLUMN "bitrate" INTEGER,
ADD COLUMN "processingStatus" TEXT NOT NULL DEFAULT 'uploaded',
ADD COLUMN "processingError" TEXT,
ADD COLUMN "processedAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "MediaAsset_playMp4ObjectKey_key" ON "MediaAsset"("playMp4ObjectKey");
