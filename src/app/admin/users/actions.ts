"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { phoneSchema } from "@/lib/api";
import { requireAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";

const grantSchema = z.object({
  phone: phoneSchema,
  courseId: z.string().trim().min(1),
  validityDays: z.coerce.number().int().min(1),
});

const resetPasswordSchema = z
  .object({
    phone: phoneSchema,
    password: z.string().min(6, "密码至少需要 6 位"),
    confirmPassword: z.string().min(6, "确认密码至少需要 6 位"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"],
  });

export type ResetUserPasswordState = {
  ok: boolean;
  message: string;
};

export async function grantCourse(formData: FormData) {
  await requireAdminSession();
  const data = grantSchema.parse({
    phone: formData.get("phone"),
    courseId: formData.get("courseId"),
    validityDays: formData.get("validityDays") || 365,
  });

  const course = await prisma.course.findUnique({ where: { id: data.courseId } });
  if (!course) return;

  const user = await prisma.user.upsert({
    where: { phone: data.phone },
    update: {},
    create: { phone: data.phone },
  });
  const startsAt = new Date();
  const expiresAt = new Date(startsAt.getTime() + data.validityDays * 24 * 60 * 60 * 1000);

  await prisma.courseEntitlement.create({
    data: {
      userId: user.id,
      courseId: course.id,
      source: "admin",
      startsAt,
      expiresAt,
    },
  });

  revalidatePath("/admin/users");
}

export async function resetUserPassword(_state: ResetUserPasswordState, formData: FormData): Promise<ResetUserPasswordState> {
  await requireAdminSession();
  const parsed = resetPasswordSchema.safeParse({
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "请检查手机号和密码" };
  }

  const user = await prisma.user.findUnique({
    where: { phone: parsed.data.phone },
    select: { id: true },
  });

  if (!user) {
    return { ok: false, message: "没有找到这个手机号对应的用户" };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  revalidatePath("/admin/users");
  return { ok: true, message: `已更新 ${parsed.data.phone} 的登录密码` };
}
