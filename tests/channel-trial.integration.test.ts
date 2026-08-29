import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createTrialRegistration } from "@/lib/channel-trial/registrations";
import { ensureEnrollmentForPaidOrder } from "@/lib/channel-trial/enrollments";
import { prisma } from "@/lib/db";

const integrationEnabled = Boolean(process.env.DATABASE_URL);

describe("channel trial PostgreSQL integration", () => {
  it("keeps legacy paid orders outside enrollment and makes class enrollment idempotent", { skip: !integrationEnabled }, async () => {
    const suffix = Date.now().toString();
    const course = await prisma.course.create({
      data: { title: `测试课程 ${suffix}`, slug: `integration-${suffix}`, summary: "test", description: "test", priceCents: 359900, status: "draft" },
    });
    const offering = await prisma.courseOffering.create({
      data: { courseId: course.id, title: "测试班", code: `TEST-${suffix}`, capacity: 8, status: "open" },
    });
    const user = await prisma.user.create({ data: { phone: `138${suffix.slice(-8).padStart(8, "0")}` } });
    const theme = await prisma.trialTheme.create({ data: { slug: `theme-${suffix}`, title: "测试试听", summary: "test", description: "test", status: "published", courseId: course.id } });
    const session = await prisma.trialSession.create({ data: { themeId: theme.id, title: "测试场次", status: "published", studentCapacity: 1, observerCapacity: 0, venueCapacity: 3, staffCount: 1 } });
    const channel = await prisma.channel.create({ data: { code: `channel-${suffix}`, name: "测试渠道" } });
    const invite = await prisma.inviteLink.create({ data: { channelId: channel.id, medium: "test", contentCode: "test", shortCode: `test-${suffix}`, themeId: theme.id, sessionId: session.id } });
    const { registration } = await prisma.$transaction((tx) => createTrialRegistration(tx, {
      sessionId: session.id,
      themeId: theme.id,
      inviteLinkId: invite.id,
      parentName: "家长",
      parentPhone: user.phone,
      childName: "小宇",
      childAge: 10,
      observerRequested: false,
      privacyConsent: true,
      contactConsent: true,
    }));
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        courseId: course.id,
        offeringId: offering.id,
        registrationId: registration.id,
        childNameSnapshot: registration.childName,
        merchantOrderNo: `ORDER-${suffix}`,
        channel: "manual",
        status: "paid",
        amountCents: course.priceCents,
        enrollmentStatus: "queued",
      },
    });

    const first = await prisma.$transaction((tx) => ensureEnrollmentForPaidOrder(tx, order.id));
    const second = await prisma.$transaction((tx) => ensureEnrollmentForPaidOrder(tx, order.id));
    assert.equal(first?.id, second?.id);
    assert.equal(await prisma.enrollment.count({ where: { offeringId: offering.id } }), 1);

    const legacy = await prisma.order.create({
      data: { userId: user.id, courseId: course.id, merchantOrderNo: `LEGACY-${suffix}`, channel: "wechat", status: "paid", amountCents: course.priceCents },
    });
    assert.equal(await prisma.$transaction((tx) => ensureEnrollmentForPaidOrder(tx, legacy.id)), null);
    assert.equal(await prisma.enrollment.count({ where: { userId: user.id } }), 1);

    await prisma.order.deleteMany({ where: { id: { in: [order.id, legacy.id] } } });
    await prisma.enrollment.deleteMany({ where: { offeringId: offering.id } });
    await prisma.trialRegistration.delete({ where: { id: registration.id } });
    await prisma.inviteLink.delete({ where: { id: invite.id } });
    await prisma.channel.delete({ where: { id: channel.id } });
    await prisma.trialSession.delete({ where: { id: session.id } });
    await prisma.trialTheme.delete({ where: { id: theme.id } });
    await prisma.courseOffering.delete({ where: { id: offering.id } });
    await prisma.user.delete({ where: { id: user.id } });
    await prisma.course.delete({ where: { id: course.id } });
  });

  it("does not oversell child capacity under concurrent registrations", { skip: !integrationEnabled }, async () => {
    const suffix = `${Date.now()}-capacity`;
    const theme = await prisma.trialTheme.create({ data: { slug: `theme-${suffix}`, title: "容量测试", summary: "test", description: "test", status: "published" } });
    const session = await prisma.trialSession.create({ data: { themeId: theme.id, title: "容量场次", status: "published", studentCapacity: 1, observerCapacity: 0, venueCapacity: 2, staffCount: 1 } });
    const requests = [1, 2].map((index) => prisma.$transaction((tx) => createTrialRegistration(tx, {
      sessionId: session.id,
      themeId: theme.id,
      parentName: `家长${index}`,
      parentPhone: `1380000${suffix.slice(-4)}${index}`,
      childName: `孩子${index}`,
      observerRequested: false,
      privacyConsent: true,
      contactConsent: true,
    })));
    const results = await Promise.allSettled(requests);
    assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
    assert.equal(await prisma.trialRegistration.count({ where: { sessionId: session.id } }), 1);
    await prisma.trialRegistration.deleteMany({ where: { sessionId: session.id } });
    await prisma.trialSession.delete({ where: { id: session.id } });
    await prisma.trialTheme.delete({ where: { id: theme.id } });
  });
});
