-- AlterEnum
ALTER TYPE "PaymentChannel" ADD VALUE 'manual';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "childAgeSnapshot" INTEGER,
ADD COLUMN     "childGradeSnapshot" TEXT,
ADD COLUMN     "childNameSnapshot" TEXT,
ADD COLUMN     "inviteLinkId" TEXT,
ADD COLUMN     "manualMethod" TEXT,
ADD COLUMN     "manualNote" TEXT,
ADD COLUMN     "manualPaidAt" TIMESTAMP(3),
ADD COLUMN     "manualRecordedById" TEXT,
ADD COLUMN     "offeringId" TEXT,
ADD COLUMN     "registrationId" TEXT,
ADD COLUMN     "sourceChannel" TEXT,
ADD COLUMN     "sourceContentCode" TEXT,
ADD COLUMN     "sourceMedium" TEXT;

-- CreateTable
CREATE TABLE "Channel" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "commissionRate" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Channel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InviteLink" (
    "id" TEXT NOT NULL,
    "channelId" TEXT NOT NULL,
    "medium" TEXT NOT NULL,
    "contentCode" TEXT NOT NULL,
    "themeId" TEXT,
    "sessionId" TEXT,
    "shortCode" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "expiresAt" TIMESTAMP(3),
    "clickCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InviteLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrialTheme" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "interactionGoals" JSONB,
    "questionPrompts" JSONB,
    "courseId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrialTheme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrialSession" (
    "id" TEXT NOT NULL,
    "themeId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "startAt" TIMESTAMP(3),
    "endAt" TIMESTAMP(3),
    "registrationDeadline" TIMESTAMP(3),
    "venue" TEXT,
    "venueDetails" TEXT,
    "studentCapacity" INTEGER NOT NULL DEFAULT 8,
    "observerCapacity" INTEGER NOT NULL DEFAULT 0,
    "venueCapacity" INTEGER NOT NULL DEFAULT 12,
    "staffCount" INTEGER NOT NULL DEFAULT 2,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrialSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrialRegistration" (
    "id" TEXT NOT NULL,
    "accessTokenHash" TEXT NOT NULL,
    "accessTokenLast4" TEXT NOT NULL,
    "confirmationCode" TEXT NOT NULL,
    "parentName" TEXT NOT NULL,
    "parentPhone" TEXT NOT NULL,
    "childName" TEXT NOT NULL,
    "childAge" INTEGER,
    "childGrade" TEXT,
    "city" TEXT,
    "aiExperience" TEXT,
    "interests" TEXT,
    "desiredProject" TEXT,
    "observerRequested" BOOLEAN NOT NULL DEFAULT false,
    "privacyConsentAt" TIMESTAMP(3) NOT NULL,
    "contactConsentAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'submitted',
    "wechatStatus" TEXT NOT NULL DEFAULT 'wechat_pending',
    "attendanceStatus" TEXT NOT NULL DEFAULT 'unconfirmed',
    "intentStatus" TEXT NOT NULL DEFAULT 'unknown',
    "purchaseStatus" TEXT NOT NULL DEFAULT 'not_purchased',
    "sourceChannelId" TEXT,
    "sourceMedium" TEXT,
    "sourceContentCode" TEXT,
    "sourceSnapshot" JSONB,
    "inviteLinkId" TEXT,
    "themeId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT,

    CONSTRAINT "TrialRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrialObservation" (
    "id" TEXT NOT NULL,
    "registrationId" TEXT NOT NULL,
    "spoke" BOOLEAN NOT NULL DEFAULT false,
    "expressedIdea" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "formedDirection" BOOLEAN NOT NULL DEFAULT false,
    "creativeDirection" TEXT,
    "continuationIntent" TEXT,
    "teacherAdvice" TEXT,
    "parentFeedback" TEXT,
    "observedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "trialSessionId" TEXT,

    CONSTRAINT "TrialObservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CourseOffering" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "startAt" TIMESTAMP(3),
    "endAt" TIMESTAMP(3),
    "weeklySchedule" TEXT,
    "venue" TEXT,
    "capacity" INTEGER NOT NULL DEFAULT 8,
    "status" TEXT NOT NULL DEFAULT 'planned',
    "allowLateEnrollment" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CourseOffering_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Enrollment" (
    "id" TEXT NOT NULL,
    "offeringId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "orderId" TEXT,
    "registrationId" TEXT,
    "childKey" TEXT NOT NULL,
    "childName" TEXT NOT NULL,
    "childAge" INTEGER,
    "childGrade" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Enrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChannelReportSnapshot" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "cutoffAt" TIMESTAMP(3) NOT NULL,
    "stats" JSONB NOT NULL,
    "html" TEXT NOT NULL,
    "sendStatus" TEXT NOT NULL DEFAULT 'draft',
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChannelReportSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailDeliveryLog" (
    "id" TEXT NOT NULL,
    "reportId" TEXT,
    "recipient" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "messageId" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailDeliveryLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminAuditLog" (
    "id" TEXT NOT NULL,
    "adminId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Channel_code_key" ON "Channel"("code");

-- CreateIndex
CREATE INDEX "Channel_status_idx" ON "Channel"("status");

-- CreateIndex
CREATE UNIQUE INDEX "InviteLink_shortCode_key" ON "InviteLink"("shortCode");

-- CreateIndex
CREATE INDEX "InviteLink_channelId_status_idx" ON "InviteLink"("channelId", "status");

-- CreateIndex
CREATE INDEX "InviteLink_themeId_idx" ON "InviteLink"("themeId");

-- CreateIndex
CREATE INDEX "InviteLink_sessionId_idx" ON "InviteLink"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "TrialTheme_slug_key" ON "TrialTheme"("slug");

-- CreateIndex
CREATE INDEX "TrialTheme_status_idx" ON "TrialTheme"("status");

-- CreateIndex
CREATE INDEX "TrialSession_themeId_status_idx" ON "TrialSession"("themeId", "status");

-- CreateIndex
CREATE INDEX "TrialSession_startAt_idx" ON "TrialSession"("startAt");

-- CreateIndex
CREATE UNIQUE INDEX "TrialRegistration_accessTokenHash_key" ON "TrialRegistration"("accessTokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "TrialRegistration_confirmationCode_key" ON "TrialRegistration"("confirmationCode");

-- CreateIndex
CREATE INDEX "TrialRegistration_sessionId_status_idx" ON "TrialRegistration"("sessionId", "status");

-- CreateIndex
CREATE INDEX "TrialRegistration_parentPhone_idx" ON "TrialRegistration"("parentPhone");

-- CreateIndex
CREATE INDEX "TrialRegistration_sourceChannelId_idx" ON "TrialRegistration"("sourceChannelId");

-- CreateIndex
CREATE UNIQUE INDEX "TrialRegistration_sessionId_parentPhone_childName_childAge_key" ON "TrialRegistration"("sessionId", "parentPhone", "childName", "childAge");

-- CreateIndex
CREATE UNIQUE INDEX "TrialObservation_registrationId_key" ON "TrialObservation"("registrationId");

-- CreateIndex
CREATE UNIQUE INDEX "CourseOffering_code_key" ON "CourseOffering"("code");

-- CreateIndex
CREATE INDEX "CourseOffering_courseId_status_idx" ON "CourseOffering"("courseId", "status");

-- CreateIndex
CREATE INDEX "CourseOffering_startAt_idx" ON "CourseOffering"("startAt");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_orderId_key" ON "Enrollment"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_registrationId_key" ON "Enrollment"("registrationId");

-- CreateIndex
CREATE INDEX "Enrollment_offeringId_status_idx" ON "Enrollment"("offeringId", "status");

-- CreateIndex
CREATE INDEX "Enrollment_userId_status_idx" ON "Enrollment"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_offeringId_userId_childKey_key" ON "Enrollment"("offeringId", "userId", "childKey");

-- CreateIndex
CREATE INDEX "ChannelReportSnapshot_sessionId_generatedAt_idx" ON "ChannelReportSnapshot"("sessionId", "generatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ChannelReportSnapshot_sessionId_version_key" ON "ChannelReportSnapshot"("sessionId", "version");

-- CreateIndex
CREATE INDEX "EmailDeliveryLog_reportId_idx" ON "EmailDeliveryLog"("reportId");

-- CreateIndex
CREATE INDEX "EmailDeliveryLog_status_createdAt_idx" ON "EmailDeliveryLog"("status", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_entityType_entityId_idx" ON "AdminAuditLog"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "AdminAuditLog_adminId_createdAt_idx" ON "AdminAuditLog"("adminId", "createdAt");

-- CreateIndex
CREATE INDEX "Order_offeringId_status_idx" ON "Order"("offeringId", "status");

-- CreateIndex
CREATE INDEX "Order_registrationId_idx" ON "Order"("registrationId");

-- CreateIndex
CREATE INDEX "Order_inviteLinkId_idx" ON "Order"("inviteLinkId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_offeringId_fkey" FOREIGN KEY ("offeringId") REFERENCES "CourseOffering"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "TrialRegistration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_inviteLinkId_fkey" FOREIGN KEY ("inviteLinkId") REFERENCES "InviteLink"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_manualRecordedById_fkey" FOREIGN KEY ("manualRecordedById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InviteLink" ADD CONSTRAINT "InviteLink_channelId_fkey" FOREIGN KEY ("channelId") REFERENCES "Channel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InviteLink" ADD CONSTRAINT "InviteLink_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "TrialTheme"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InviteLink" ADD CONSTRAINT "InviteLink_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "TrialSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrialTheme" ADD CONSTRAINT "TrialTheme_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrialSession" ADD CONSTRAINT "TrialSession_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "TrialTheme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrialRegistration" ADD CONSTRAINT "TrialRegistration_sourceChannelId_fkey" FOREIGN KEY ("sourceChannelId") REFERENCES "Channel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrialRegistration" ADD CONSTRAINT "TrialRegistration_inviteLinkId_fkey" FOREIGN KEY ("inviteLinkId") REFERENCES "InviteLink"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrialRegistration" ADD CONSTRAINT "TrialRegistration_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "TrialTheme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrialRegistration" ADD CONSTRAINT "TrialRegistration_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "TrialSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrialRegistration" ADD CONSTRAINT "TrialRegistration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrialObservation" ADD CONSTRAINT "TrialObservation_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "TrialRegistration"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrialObservation" ADD CONSTRAINT "TrialObservation_trialSessionId_fkey" FOREIGN KEY ("trialSessionId") REFERENCES "TrialSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CourseOffering" ADD CONSTRAINT "CourseOffering_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_offeringId_fkey" FOREIGN KEY ("offeringId") REFERENCES "CourseOffering"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "TrialRegistration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChannelReportSnapshot" ADD CONSTRAINT "ChannelReportSnapshot_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "TrialSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDeliveryLog" ADD CONSTRAINT "EmailDeliveryLog_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "ChannelReportSnapshot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminAuditLog" ADD CONSTRAINT "AdminAuditLog_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
