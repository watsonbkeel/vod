import type { Prisma, StudentProject, StudentPortfolio } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";

const slugSchema = z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();
const stringList = z.array(z.string().trim().min(1).max(240)).max(30).optional();

const projectTypeSchema = z.enum(["miniprogram", "website", "h5", "game", "app", "tool", "other"]);

export const showcaseIngestSchema = z.object({
  student: z.object({
    slug: slugSchema,
    displayName: z.string().trim().min(1).max(60).optional(),
    avatarUrl: optionalText(1000),
    ageRange: optionalText(30),
    learningDuration: optionalText(80),
    intro: optionalText(2000),
    completedCourses: z.number().int().min(0).max(999).optional(),
    featured: z.boolean().optional(),
    published: z.boolean().optional(),
    sortOrder: z.number().int().min(-9999).max(9999).optional(),
  }),
  project: z.object({
    slug: slugSchema,
    title: z.string().trim().min(1).max(120).optional(),
    type: projectTypeSchema.optional(),
    summary: z.string().trim().min(1).max(500).optional(),
    content: z.string().trim().min(1).max(10000).optional(),
    coverImage: z.string().trim().min(1).max(1000).optional(),
    images: stringList,
    qrCodeUrl: optionalText(1000),
    demoUrl: optionalText(1000),
    videoUrl: optionalText(1000),
    techStack: stringList,
    highlights: stringList,
    studentThoughts: optionalText(2000),
    featured: z.boolean().optional(),
    published: z.boolean().optional(),
    sortOrder: z.number().int().min(-9999).max(9999).optional(),
    publishedAt: z.string().date().nullable().optional(),
  }),
});

export type ShowcaseIngestPayload = z.infer<typeof showcaseIngestSchema>;

function projectDate(value: string | null | undefined) {
  if (value === undefined) return undefined;
  if (value === null) return null;

  return new Date(`${value}T12:00:00.000Z`);
}

function requireForCreate<T>(value: T | undefined, field: string): T {
  if (value === undefined) {
    throw new Error(`新建记录缺少字段：${field}`);
  }

  return value;
}

function studentData(
  input: ShowcaseIngestPayload["student"],
  current: StudentPortfolio | null,
  projectPublished: boolean,
) {
  const published = input.published ?? current?.published ?? projectPublished;

  if (projectPublished && !published) {
    throw new Error("公开作品要求学生资料同时公开");
  }

  return {
    displayName: input.displayName ?? requireForCreate(current?.displayName, "student.displayName"),
    avatarUrl: input.avatarUrl === undefined ? current?.avatarUrl ?? null : input.avatarUrl,
    ageRange: input.ageRange === undefined ? current?.ageRange ?? null : input.ageRange,
    learningDuration: input.learningDuration === undefined ? current?.learningDuration ?? null : input.learningDuration,
    intro: input.intro === undefined ? current?.intro ?? null : input.intro,
    completedCourses: input.completedCourses ?? current?.completedCourses ?? 0,
    featured: input.featured ?? current?.featured ?? false,
    published,
    sortOrder: input.sortOrder ?? current?.sortOrder ?? 0,
  };
}

function projectData(
  input: ShowcaseIngestPayload["project"],
  current: StudentProject | null,
  studentId: string,
) {
  return {
    studentId,
    title: input.title ?? requireForCreate(current?.title, "project.title"),
    type: input.type ?? requireForCreate(current?.type, "project.type"),
    summary: input.summary ?? requireForCreate(current?.summary, "project.summary"),
    content: input.content ?? requireForCreate(current?.content, "project.content"),
    coverImage: input.coverImage ?? requireForCreate(current?.coverImage, "project.coverImage"),
    images: (input.images ?? (current?.images as string[] | undefined) ?? []) as Prisma.InputJsonValue,
    qrCodeUrl: input.qrCodeUrl === undefined ? current?.qrCodeUrl ?? null : input.qrCodeUrl,
    demoUrl: input.demoUrl === undefined ? current?.demoUrl ?? null : input.demoUrl,
    videoUrl: input.videoUrl === undefined ? current?.videoUrl ?? null : input.videoUrl,
    techStack: (input.techStack ?? (current?.techStack as string[] | undefined) ?? []) as Prisma.InputJsonValue,
    highlights: (input.highlights ?? (current?.highlights as string[] | undefined) ?? []) as Prisma.InputJsonValue,
    studentThoughts: input.studentThoughts === undefined ? current?.studentThoughts ?? null : input.studentThoughts,
    featured: input.featured ?? current?.featured ?? false,
    published: input.published ?? current?.published ?? false,
    sortOrder: input.sortOrder ?? current?.sortOrder ?? 0,
    publishedAt: projectDate(input.publishedAt) ?? current?.publishedAt ?? null,
  };
}

export async function upsertShowcaseFromApi(payload: ShowcaseIngestPayload) {
  return prisma.$transaction(async (tx) => {
    const [currentStudent, currentProject] = await Promise.all([
      tx.studentPortfolio.findUnique({ where: { slug: payload.student.slug } }),
      tx.studentProject.findUnique({ where: { slug: payload.project.slug } }),
    ]);
    const expectedProjectPublished = payload.project.published ?? currentProject?.published ?? false;
    const student = currentStudent
      ? await tx.studentPortfolio.update({
          where: { id: currentStudent.id },
          data: studentData(payload.student, currentStudent, expectedProjectPublished),
        })
      : await tx.studentPortfolio.create({
          data: {
            slug: payload.student.slug,
            ...studentData(payload.student, null, expectedProjectPublished),
          },
        });
    const project = currentProject
      ? await tx.studentProject.update({
          where: { id: currentProject.id },
          data: projectData(payload.project, currentProject, student.id),
        })
      : await tx.studentProject.create({
          data: {
            slug: payload.project.slug,
            ...projectData(payload.project, null, student.id),
          },
        });

    return {
      student: {
        id: student.id,
        slug: student.slug,
        created: !currentStudent,
      },
      project: {
        id: project.id,
        slug: project.slug,
        created: !currentProject,
      },
    };
  });
}
