-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "enrolledAt" TIMESTAMP(3),
ADD COLUMN     "enrollmentError" TEXT,
ADD COLUMN     "enrollmentStatus" TEXT NOT NULL DEFAULT 'not_applicable';
