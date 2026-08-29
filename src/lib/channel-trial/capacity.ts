import { Prisma } from "@prisma/client";

export type TrialCapacityConfig = {
  studentCapacity: number;
  observerCapacity: number;
  venueCapacity: number;
  staffCount: number;
};

export type TrialCapacityUsage = {
  students: number;
  observers: number;
};

export function normalizeTrialIdentity(value: string) {
  return value.replace(/\s+/g, "").trim();
}

export function calculateTrialCapacity(config: TrialCapacityConfig, usage: TrialCapacityUsage, observerRequested: boolean) {
  const students = usage.students + 1;
  const observers = usage.observers + (observerRequested ? 1 : 0);
  const total = students + observers + config.staffCount;

  if (students > config.studentCapacity) {
    return { ok: false as const, error: "孩子席位已满", students, observers, total };
  }
  if (observerRequested && observers > config.observerCapacity) {
    return { ok: false as const, error: "家长旁听席已满", students, observers, total };
  }
  if (total > config.venueCapacity) {
    return { ok: false as const, error: "场地总容量已满", students, observers, total };
  }
  return { ok: true as const, students, observers, total };
}

type CapacityDb = Prisma.TransactionClient;

export async function reserveTrialCapacity(
  tx: CapacityDb,
  sessionId: string,
  observerRequested: boolean,
  identity: { parentPhone: string; childName: string; childAge?: number | null },
) {
  await tx.$executeRawUnsafe("SELECT pg_advisory_xact_lock(hashtext($1))", sessionId);

  const session = await tx.trialSession.findUnique({ where: { id: sessionId } });
  if (!session) throw new Error("试听场次不存在");

  const duplicate = await tx.trialRegistration.findFirst({
    where: {
      sessionId,
      parentPhone: normalizeTrialIdentity(identity.parentPhone),
      childName: normalizeTrialIdentity(identity.childName),
      childAge: identity.childAge ?? null,
      status: { not: "cancelled" },
    },
    select: { id: true, confirmationCode: true },
  });
  if (duplicate) throw new Error("同一孩子已经报名本场试听");

  const [students, observers] = await Promise.all([
    tx.trialRegistration.count({ where: { sessionId, status: { not: "cancelled" } } }),
    tx.trialRegistration.count({ where: { sessionId, observerRequested: true, status: { not: "cancelled" } } }),
  ]);
  const result = calculateTrialCapacity(session, { students, observers }, observerRequested);
  if (!result.ok) throw new Error(result.error);

  return { session, students, observers };
}
