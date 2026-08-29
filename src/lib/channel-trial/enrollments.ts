import type { Prisma, PrismaClient } from "@prisma/client";

type EnrollmentDb = Pick<PrismaClient, "order" | "enrollment" | "trialRegistration"> | Pick<Prisma.TransactionClient, "order" | "enrollment" | "trialRegistration">;

type ChildSnapshot = {
  name: string;
  age?: number | null;
  grade?: string | null;
};

export function buildEnrollmentChildKey(child: ChildSnapshot) {
  return [child.name.trim(), child.age ?? "", child.grade?.trim() ?? ""].join("|");
}

function getChildSnapshot(order: {
  registration?: { childName: string; childAge: number | null; childGrade: string | null } | null;
  childNameSnapshot?: string | null;
  childAgeSnapshot?: number | null;
  childGradeSnapshot?: string | null;
}): ChildSnapshot {
  if (order.registration) {
    return {
      name: order.registration.childName,
      age: order.registration.childAge,
      grade: order.registration.childGrade,
    };
  }

  if (order.childNameSnapshot?.trim()) {
    return {
      name: order.childNameSnapshot,
      age: order.childAgeSnapshot,
      grade: order.childGradeSnapshot,
    };
  }

  throw new Error("入班失败：缺少孩子信息");
}

export async function ensureEnrollmentForPaidOrder(
  tx: EnrollmentDb,
  orderId: string,
  options?: { onLegacyOrder?: () => void },
) {
  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { offering: true, registration: true },
  });

  if (!order) {
    throw new Error("入班失败：订单不存在");
  }

  if (order.status !== "paid") {
    throw new Error("入班失败：订单尚未支付");
  }

  if (!order.offeringId || !order.offering) {
    options?.onLegacyOrder?.();
    return null;
  }

  const child = getChildSnapshot(order);
  const childKey = buildEnrollmentChildKey(child);
  const existing = await tx.enrollment.findUnique({
    where: {
      offeringId_userId_childKey: {
        offeringId: order.offeringId,
        userId: order.userId,
        childKey,
      },
    },
  });

  if (existing) {
    if (existing.orderId !== order.id || existing.registrationId !== (order.registrationId ?? null)) {
      const enrollment = await tx.enrollment.update({
        where: { id: existing.id },
        data: {
          orderId: existing.orderId ?? order.id,
          registrationId: existing.registrationId ?? order.registrationId,
        },
      });
      await markEnrollmentReady(tx, order.id);
      return enrollment;
    }
    await markEnrollmentReady(tx, order.id);
    return existing;
  }

  const lockedTx = tx as typeof tx & { $executeRaw?: (query: unknown) => Promise<number>; $executeRawUnsafe?: (...args: unknown[]) => Promise<number> };
  if (lockedTx.$executeRawUnsafe) {
    await lockedTx.$executeRawUnsafe("SELECT pg_advisory_xact_lock(hashtext($1))", order.offeringId);
  }

  const existingAfterLock = await tx.enrollment.findUnique({
    where: {
      offeringId_userId_childKey: {
        offeringId: order.offeringId,
        userId: order.userId,
        childKey,
      },
    },
  });
  if (existingAfterLock) return existingAfterLock;

  const enrolledCount = await tx.enrollment.count({
    where: { offeringId: order.offeringId, status: { not: "cancelled" } },
  });
  if (enrolledCount >= order.offering.capacity) {
    throw new Error("入班失败：该班级名额已满");
  }

  try {
    const enrollment = await tx.enrollment.create({
      data: {
        offeringId: order.offeringId,
        userId: order.userId,
        orderId: order.id,
        registrationId: order.registrationId,
        childKey,
        childName: child.name.trim(),
        childAge: child.age,
        childGrade: child.grade?.trim() || null,
      },
    });
    await markEnrollmentReady(tx, order.id);
    return enrollment;
  } catch (error) {
    if (error instanceof Error && "code" in error && (error as { code?: string }).code === "P2002") {
      const concurrent = await tx.enrollment.findUnique({
        where: {
          offeringId_userId_childKey: {
            offeringId: order.offeringId,
            userId: order.userId,
            childKey,
          },
        },
      });
      if (concurrent) return concurrent;
    }
    throw error;
  }
}

async function markEnrollmentReady(tx: EnrollmentDb, orderId: string) {
  await tx.order.update({
    where: { id: orderId },
    data: {
      enrollmentStatus: "enrolled",
      enrollmentError: null,
      enrolledAt: new Date(),
    },
  });
  const order = await tx.order.findUnique({ where: { id: orderId }, select: { registrationId: true } });
  if (order?.registrationId) {
    await tx.trialRegistration.update({
      where: { id: order.registrationId },
      data: { purchaseStatus: "paid" },
    });
  }
}

export async function provisionEnrollmentForPaidOrder(db: PrismaClient, orderId: string) {
  try {
    const enrollment = await db.$transaction(async (tx) => ensureEnrollmentForPaidOrder(tx, orderId));
    return { enrollment, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "入班失败";
    await db.order.update({
      where: { id: orderId },
      data: {
        enrollmentStatus: "failed",
        enrollmentError: message.slice(0, 500),
      },
    });
    return { enrollment: null, error: message };
  }
}

export function isPrismaUniqueConflict(error: unknown) {
  return error instanceof Error && "code" in error && (error as { code?: string }).code === "P2002";
}
