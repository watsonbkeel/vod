import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { jsonOk } from "@/lib/api";
import { isShowcaseIngestAuthorized } from "@/lib/showcase/ingest-auth";
import { showcaseIngestSchema, upsertShowcaseFromApi } from "@/lib/showcase/ingest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function revalidateShowcase(studentSlug: string, projectSlug: string) {
  revalidatePath("/");
  revalidatePath("/students");
  revalidatePath("/projects");
  revalidatePath(`/students/${studentSlug}`);
  revalidatePath(`/projects/${projectSlug}`);
  revalidatePath("/sitemap.xml");
}

export async function POST(request: Request) {
  if (!isShowcaseIngestAuthorized(request)) {
    return Response.json(
      { ok: false, error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const payload = showcaseIngestSchema.parse(await request.json());
    const result = await upsertShowcaseFromApi(payload);
    revalidateShowcase(result.student.slug, result.project.slug);

    return jsonOk(
      {
        student: result.student,
        project: result.project,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (!(error instanceof ZodError)) {
      console.error("[showcase] ingest failed", error instanceof Error ? error.message : "Unknown error");
    }

    const message = error instanceof ZodError
      ? "请求参数不符合学生作品导入规范"
      : error instanceof Error
        ? error.message
        : "学生作品保存失败";

    return Response.json(
      { ok: false, error: message },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
}
