import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { prisma } from "@/lib/db";
import { getAdminSession, requireAdminSession } from "@/lib/auth/admin";

const createSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  code: z.string().trim().min(1).max(80),
  startAt: z.string().datetime().nullable().optional(),
  endAt: z.string().datetime().nullable().optional(),
  weeklySchedule: z.string().trim().max(500).nullable().optional(),
  venue: z.string().trim().max(500).nullable().optional(),
  capacity: z.number().int().min(1).max(100).default(8),
  status: z.string().trim().min(1).default("planned"),
  allowLateEnrollment: z.boolean().default(false),
});

export async function GET() {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  await requireAdminSession();
  const offerings = await prisma.courseOffering.findMany({
    orderBy: [{ startAt: "asc" }, { createdAt: "desc" }],
    include: { course: { select: { title: true, slug: true } }, _count: { select: { enrollments: true } } },
  });
  return jsonOk(offerings);
}

export async function POST(request: Request) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);

  try {
    const body = createSchema.parse(await request.json());
    const course = await prisma.course.findUnique({ where: { id: body.courseId } });
    if (!course) return jsonError("课程不存在", 404);
    const offering = await prisma.$transaction(async (tx) => {
      const created = await tx.courseOffering.create({
        data: {
          courseId: body.courseId,
          title: body.title,
          code: body.code,
          startAt: body.startAt ? new Date(body.startAt) : null,
          endAt: body.endAt ? new Date(body.endAt) : null,
          weeklySchedule: body.weeklySchedule || null,
          venue: body.venue || null,
          capacity: body.capacity,
          status: body.status,
          allowLateEnrollment: body.allowLateEnrollment,
        },
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "create", entityType: "course_offering", entityId: created.id });
      return created;
    });
    return jsonOk(offering, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError("班级信息不完整", 400);
    if (error instanceof Error && "code" in error && (error as { code?: string }).code === "P2002") return jsonError("班级编号已存在", 409);
    return jsonError("创建班级失败", 400);
  }
}
