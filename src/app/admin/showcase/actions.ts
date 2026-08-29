"use server";

import type { Prisma, StudentProjectType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import { parseLines, PROJECT_TYPE_OPTIONS } from "@/lib/showcase";

const slugSchema = z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const studentSchema = z.object({
  displayName: z.string().trim().min(1).max(60),
  slug: slugSchema,
  avatarUrl: z.string().trim().max(1000),
  ageRange: z.string().trim().max(30),
  learningDuration: z.string().trim().max(80),
  intro: z.string().trim().max(2000),
  completedCourses: z.coerce.number().int().min(0).max(999),
  sortOrder: z.coerce.number().int().min(-9999).max(9999),
});

const projectSchema = z.object({
  studentId: z.string().trim().min(1),
  title: z.string().trim().min(1).max(120),
  slug: slugSchema,
  type: z.enum(PROJECT_TYPE_OPTIONS.map((item) => item.value) as [StudentProjectType, ...StudentProjectType[]]),
  summary: z.string().trim().min(1).max(500),
  content: z.string().trim().min(1).max(10000),
  coverImage: z.string().trim().min(1).max(1000),
  qrCodeUrl: z.string().trim().max(1000),
  demoUrl: z.string().trim().max(1000),
  videoUrl: z.string().trim().max(1000),
  studentThoughts: z.string().trim().max(2000),
  publishedAt: z.string().trim(),
  sortOrder: z.coerce.number().int().min(-9999).max(9999),
});

function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function nullable(value: string) {
  return value || null;
}

function parseStudentForm(formData: FormData) {
  const data = studentSchema.parse({
    displayName: formData.get("displayName"),
    slug: formData.get("slug"),
    avatarUrl: formData.get("avatarUrl"),
    ageRange: formData.get("ageRange"),
    learningDuration: formData.get("learningDuration"),
    intro: formData.get("intro"),
    completedCourses: formData.get("completedCourses") || 0,
    sortOrder: formData.get("sortOrder") || 0,
  });

  return {
    displayName: data.displayName,
    slug: data.slug,
    avatarUrl: nullable(data.avatarUrl),
    ageRange: nullable(data.ageRange),
    learningDuration: nullable(data.learningDuration),
    intro: nullable(data.intro),
    completedCourses: data.completedCourses,
    featured: checkbox(formData, "featured"),
    published: checkbox(formData, "published"),
    sortOrder: data.sortOrder,
  };
}

function parseProjectForm(formData: FormData) {
  const data = projectSchema.parse({
    studentId: formData.get("studentId"),
    title: formData.get("title"),
    slug: formData.get("slug"),
    type: formData.get("type"),
    summary: formData.get("summary"),
    content: formData.get("content"),
    coverImage: formData.get("coverImage"),
    qrCodeUrl: formData.get("qrCodeUrl"),
    demoUrl: formData.get("demoUrl"),
    videoUrl: formData.get("videoUrl"),
    studentThoughts: formData.get("studentThoughts"),
    publishedAt: formData.get("publishedAt"),
    sortOrder: formData.get("sortOrder") || 0,
  });
  const publishedAt = data.publishedAt ? new Date(`${data.publishedAt}T12:00:00.000Z`) : null;

  if (publishedAt && Number.isNaN(publishedAt.getTime())) {
    throw new Error("发布日期格式不正确");
  }

  return {
    studentId: data.studentId,
    title: data.title,
    slug: data.slug,
    type: data.type,
    summary: data.summary,
    content: data.content,
    coverImage: data.coverImage,
    images: parseLines(formData.get("images")) as Prisma.InputJsonValue,
    qrCodeUrl: nullable(data.qrCodeUrl),
    demoUrl: nullable(data.demoUrl),
    videoUrl: nullable(data.videoUrl),
    techStack: parseLines(formData.get("techStack")) as Prisma.InputJsonValue,
    highlights: parseLines(formData.get("highlights")) as Prisma.InputJsonValue,
    studentThoughts: nullable(data.studentThoughts),
    featured: checkbox(formData, "featured"),
    published: checkbox(formData, "published"),
    sortOrder: data.sortOrder,
    publishedAt,
  };
}

async function revalidateShowcase(paths: Array<string | null | undefined> = []) {
  revalidatePath("/");
  revalidatePath("/students");
  revalidatePath("/projects");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/showcase");

  for (const path of paths) {
    if (path) revalidatePath(path);
  }
}

export async function createStudent(formData: FormData) {
  await requireAdminSession();
  const student = await prisma.studentPortfolio.create({ data: parseStudentForm(formData) });
  await revalidateShowcase([`/students/${student.slug}`]);
  redirect(`/admin/showcase/students/${student.id}/edit`);
}

export async function updateStudent(studentId: string, formData: FormData) {
  await requireAdminSession();
  const existing = await prisma.studentPortfolio.findUnique({ where: { id: studentId }, select: { slug: true } });

  if (!existing) redirect("/admin/showcase");

  const student = await prisma.studentPortfolio.update({
    where: { id: studentId },
    data: parseStudentForm(formData),
  });
  await revalidateShowcase([`/students/${existing.slug}`, `/students/${student.slug}`]);
  redirect("/admin/showcase");
}

export async function deleteStudent(formData: FormData) {
  await requireAdminSession();
  const studentId = String(formData.get("studentId") ?? "");
  const student = studentId
    ? await prisma.studentPortfolio.findUnique({ where: { id: studentId }, select: { slug: true, projects: { select: { slug: true } } } })
    : null;

  if (!student) return;

  await prisma.studentPortfolio.delete({ where: { id: studentId } });
  await revalidateShowcase([`/students/${student.slug}`, ...student.projects.map((project) => `/projects/${project.slug}`)]);
}

export async function createProject(formData: FormData) {
  await requireAdminSession();
  const data = parseProjectForm(formData);
  const project = await prisma.studentProject.create({ data });
  const student = await prisma.studentPortfolio.findUnique({ where: { id: project.studentId }, select: { slug: true } });
  await revalidateShowcase([`/projects/${project.slug}`, student ? `/students/${student.slug}` : null]);
  redirect(`/admin/showcase/projects/${project.id}/edit`);
}

export async function updateProject(projectId: string, formData: FormData) {
  await requireAdminSession();
  const existing = await prisma.studentProject.findUnique({
    where: { id: projectId },
    select: { slug: true, student: { select: { slug: true } } },
  });

  if (!existing) redirect("/admin/showcase");

  const project = await prisma.studentProject.update({
    where: { id: projectId },
    data: parseProjectForm(formData),
    include: { student: { select: { slug: true } } },
  });
  await revalidateShowcase([
    `/projects/${existing.slug}`,
    `/projects/${project.slug}`,
    `/students/${existing.student.slug}`,
    `/students/${project.student.slug}`,
  ]);
  redirect("/admin/showcase");
}

export async function deleteProject(formData: FormData) {
  await requireAdminSession();
  const projectId = String(formData.get("projectId") ?? "");
  const project = projectId
    ? await prisma.studentProject.findUnique({
        where: { id: projectId },
        select: { slug: true, student: { select: { slug: true } } },
      })
    : null;

  if (!project) return;

  await prisma.studentProject.delete({ where: { id: projectId } });
  await revalidateShowcase([`/projects/${project.slug}`, `/students/${project.student.slug}`]);
}
