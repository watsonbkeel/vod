import type { Prisma, StudentProjectType } from "@prisma/client";
import { prisma } from "@/lib/db";

export const PROJECT_TYPE_OPTIONS: Array<{ value: StudentProjectType; label: string }> = [
  { value: "miniprogram", label: "小程序" },
  { value: "website", label: "网站" },
  { value: "h5", label: "H5" },
  { value: "game", label: "游戏" },
  { value: "app", label: "App" },
  { value: "tool", label: "工具" },
  { value: "other", label: "其他" },
];

export const PROJECT_TYPE_LABELS = Object.fromEntries(
  PROJECT_TYPE_OPTIONS.map((item) => [item.value, item.label]),
) as Record<StudentProjectType, string>;

export function projectTypeLabel(type: StudentProjectType) {
  return PROJECT_TYPE_LABELS[type];
}

export function stringArray(value: Prisma.JsonValue | null | undefined): string[] {
  if (!Array.isArray(value)) return [];

  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

export function parseLines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatPublishedDate(value: Date | null) {
  if (!value) return "近期完成";

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(value);
}

export async function getShowcaseStats() {
  const [studentCount, projectCount] = await Promise.all([
    prisma.studentPortfolio.count({ where: { published: true } }),
    prisma.studentProject.count({
      where: {
        published: true,
        student: { published: true },
      },
    }),
  ]);

  return { studentCount, projectCount };
}

export async function getFeaturedProjects(limit = 4) {
  return prisma.studentProject.findMany({
    where: {
      published: true,
      featured: true,
      student: { published: true },
    },
    include: {
      student: {
        select: { displayName: true, slug: true },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

export type StudentGalleryFilters = {
  query?: string;
  ageRange?: string;
  type?: string;
  minProjects?: string;
};

export async function getPublicStudents(filters: StudentGalleryFilters = {}) {
  const where: Prisma.StudentPortfolioWhereInput = {
    published: true,
    projects: {
      some: { published: true },
    },
  };
  const query = filters.query?.trim();

  if (query) {
    where.displayName = { contains: query, mode: "insensitive" };
  }

  if (filters.ageRange) {
    where.ageRange = filters.ageRange;
  }

  if (PROJECT_TYPE_OPTIONS.some((item) => item.value === filters.type)) {
    where.projects = {
      some: {
        published: true,
        type: filters.type as StudentProjectType,
      },
    };
  }

  const students = await prisma.studentPortfolio.findMany({
    where,
    include: {
      projects: {
        where: { published: true },
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }],
        select: {
          id: true,
          slug: true,
          title: true,
          coverImage: true,
          type: true,
        },
        take: 3,
      },
      _count: {
        select: {
          projects: { where: { published: true } },
        },
      },
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });

  const minimum = Number.parseInt(filters.minProjects ?? "", 10);
  return Number.isFinite(minimum) && minimum > 0
    ? students.filter((student) => student._count.projects >= minimum)
    : students;
}

export async function getStudentFilterOptions() {
  const students = await prisma.studentPortfolio.findMany({
    where: {
      published: true,
      ageRange: { not: null },
      projects: { some: { published: true } },
    },
    distinct: ["ageRange"],
    select: { ageRange: true },
    orderBy: { ageRange: "asc" },
  });

  return students
    .map((student) => student.ageRange)
    .filter((ageRange): ageRange is string => Boolean(ageRange));
}

export type ProjectGalleryFilters = {
  query?: string;
  type?: string;
  student?: string;
};

export async function getPublicProjects(filters: ProjectGalleryFilters = {}) {
  const where: Prisma.StudentProjectWhereInput = {
    published: true,
    student: { published: true },
  };
  const query = filters.query?.trim();

  if (query) {
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { summary: { contains: query, mode: "insensitive" } },
      { student: { displayName: { contains: query, mode: "insensitive" } } },
    ];
  }

  if (PROJECT_TYPE_OPTIONS.some((item) => item.value === filters.type)) {
    where.type = filters.type as StudentProjectType;
  }

  if (filters.student) {
    where.student = { published: true, slug: filters.student };
  }

  return prisma.studentProject.findMany({
    where,
    include: {
      student: {
        select: { displayName: true, slug: true, ageRange: true },
      },
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function getPublicStudentBySlug(slug: string) {
  return prisma.studentPortfolio.findFirst({
    where: { slug, published: true },
    include: {
      projects: {
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
      },
    },
  });
}

export async function getPublicProjectBySlug(slug: string) {
  return prisma.studentProject.findFirst({
    where: {
      slug,
      published: true,
      student: { published: true },
    },
    include: {
      student: true,
    },
  });
}

export async function getRelatedProjects({
  projectId,
  studentId,
  type,
  limit = 3,
}: {
  projectId: string;
  studentId: string;
  type: StudentProjectType;
  limit?: number;
}) {
  return prisma.studentProject.findMany({
    where: {
      id: { not: projectId },
      published: true,
      student: { published: true },
      OR: [{ studentId }, { type }],
    },
    include: {
      student: {
        select: { displayName: true, slug: true },
      },
    },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { sortOrder: "asc" }],
    take: limit,
  });
}
