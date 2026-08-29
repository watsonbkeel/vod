-- CreateEnum
CREATE TYPE "StudentProjectType" AS ENUM ('miniprogram', 'website', 'h5', 'game', 'app', 'tool', 'other');

-- CreateTable
CREATE TABLE "StudentPortfolio" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "ageRange" TEXT,
    "learningDuration" TEXT,
    "intro" TEXT,
    "completedCourses" INTEGER NOT NULL DEFAULT 0,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentPortfolio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentProject" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "type" "StudentProjectType" NOT NULL,
    "summary" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "coverImage" TEXT NOT NULL,
    "images" JSONB NOT NULL,
    "qrCodeUrl" TEXT,
    "demoUrl" TEXT,
    "videoUrl" TEXT,
    "techStack" JSONB NOT NULL,
    "highlights" JSONB NOT NULL,
    "studentThoughts" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentProject_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StudentPortfolio_slug_key" ON "StudentPortfolio"("slug");
CREATE INDEX "StudentPortfolio_published_sortOrder_idx" ON "StudentPortfolio"("published", "sortOrder");
CREATE UNIQUE INDEX "StudentProject_slug_key" ON "StudentProject"("slug");
CREATE INDEX "StudentProject_studentId_published_sortOrder_idx" ON "StudentProject"("studentId", "published", "sortOrder");
CREATE INDEX "StudentProject_published_featured_publishedAt_idx" ON "StudentProject"("published", "featured", "publishedAt");
CREATE INDEX "StudentProject_type_published_publishedAt_idx" ON "StudentProject"("type", "published", "publishedAt");

-- AddForeignKey
ALTER TABLE "StudentProject" ADD CONSTRAINT "StudentProject_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "StudentPortfolio"("id") ON DELETE CASCADE ON UPDATE CASCADE;
