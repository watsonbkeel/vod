import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession, requireAdminSession } from "@/lib/auth/admin";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

const schema = z.object({
  themeId: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  startAt: z.string().datetime().nullable().optional(),
  endAt: z.string().datetime().nullable().optional(),
  registrationDeadline: z.string().datetime().nullable().optional(),
  venue: z.string().trim().max(500).nullable().optional(),
  venueDetails: z.string().trim().max(2000).nullable().optional(),
  studentCapacity: z.number().int().min(1).max(50).default(8),
  observerCapacity: z.number().int().min(0).max(50).default(0),
  venueCapacity: z.number().int().min(1).max(100).default(12),
  staffCount: z.number().int().min(0).max(20).default(2),
  status: z.string().trim().min(1).default("draft"),
});

export async function GET() {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  await requireAdminSession();
  return jsonOk(await prisma.trialSession.findMany({
    orderBy: [{ startAt: "asc" }, { createdAt: "desc" }],
    include: { theme: { select: { title: true, slug: true } }, _count: { select: { registrations: true } } },
  }));
}

export async function POST(request: Request) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  try {
    const body = schema.parse(await request.json());
    const session = await prisma.$transaction(async (tx) => {
      const created = await tx.trialSession.create({
        data: {
          themeId: body.themeId,
          title: body.title,
          startAt: body.startAt ? new Date(body.startAt) : null,
          endAt: body.endAt ? new Date(body.endAt) : null,
          registrationDeadline: body.registrationDeadline ? new Date(body.registrationDeadline) : null,
          venue: body.venue || null,
          venueDetails: body.venueDetails || null,
          studentCapacity: body.studentCapacity,
          observerCapacity: body.observerCapacity,
          venueCapacity: body.venueCapacity,
          staffCount: body.staffCount,
          status: body.status,
        },
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "create", entityType: "trial_session", entityId: created.id });
      return created;
    });
    return jsonOk(session, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError("试听场次信息不完整", 400);
    return jsonError("创建试听场次失败", 400);
  }
}
