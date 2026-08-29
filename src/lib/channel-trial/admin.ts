import type { Prisma, PrismaClient } from "@prisma/client";

type AuditDb = Pick<PrismaClient, "adminAuditLog"> | Pick<Prisma.TransactionClient, "adminAuditLog">;

export async function recordAdminAudit(
  tx: AuditDb,
  input: { adminId?: string; action: string; entityType: string; entityId?: string; metadata?: Prisma.InputJsonValue },
) {
  return tx.adminAuditLog.create({
    data: {
      adminId: input.adminId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: input.metadata,
    },
  });
}
