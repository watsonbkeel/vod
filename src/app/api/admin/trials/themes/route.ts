import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession, requireAdminSession } from "@/lib/auth/admin";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

const schema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(500),
  description: z.string().trim().min(1).max(5000),
  courseId: z.string().trim().min(1).nullable().optional(),
  interactionGoals: z.array(z.string().trim().min(1)).optional(),
  questionPrompts: z.array(z.string().trim().min(1)).optional(),
  status: z.string().trim().min(1).default("draft"),
});

export async function GET() {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  await requireAdminSession();
  return jsonOk(await prisma.trialTheme.findMany({
    orderBy: { createdAt: "desc" },
    include: { course: { select: { title: true, slug: true } }, _count: { select: { sessions: true, registrations: true } } },
  }));
}

export async function POST(request: Request) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  try {
    const body = schema.parse(await request.json());
    const theme = await prisma.$transaction(async (tx) => {
      const created = await tx.trialTheme.create({
        data: {
          slug: body.slug,
          title: body.title,
          summary: body.summary,
          description: body.description,
          courseId: body.courseId ?? null,
          interactionGoals: body.interactionGoals,
          questionPrompts: body.questionPrompts,
          status: body.status,
        },
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "create", entityType: "trial_theme", entityId: created.id });
      return created;
    });
    return jsonOk(theme, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError("试听主题信息不完整", 400);
    if (error instanceof Error && "code" in error && (error as { code?: string }).code === "P2002") return jsonError("主题 slug 已存在", 409);
    return jsonError("创建试听主题失败", 400);
  }
}
