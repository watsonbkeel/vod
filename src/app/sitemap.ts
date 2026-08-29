import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

function baseUrl() {
  return (process.env.APP_URL ?? "https://v.bkeel.com").replace(/\/$/, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, students, projects] = await Promise.all([
    prisma.course.findMany({
      where: { status: "published" },
      select: { slug: true, updatedAt: true },
    }),
    prisma.studentPortfolio.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.studentProject.findMany({
      where: { published: true, student: { published: true } },
      select: { slug: true, updatedAt: true, coverImage: true },
    }),
  ]);
  const base = baseUrl();

  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/courses`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/students`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/projects`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.6 },
    ...courses.map((course) => ({
      url: `${base}/courses/${course.slug}`,
      lastModified: course.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...students.map((student) => ({
      url: `${base}/students/${student.slug}`,
      lastModified: student.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...projects.map((project) => ({
      url: `${base}/projects/${project.slug}`,
      lastModified: project.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [project.coverImage],
    })),
  ];
}
