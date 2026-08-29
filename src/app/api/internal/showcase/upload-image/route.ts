import { jsonOk } from "@/lib/api";
import { isShowcaseIngestAuthorized } from "@/lib/showcase/ingest-auth";
import { storeShowcaseImage } from "@/lib/showcase/image-upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isShowcaseIngestAuthorized(request)) {
    return Response.json(
      { ok: false, error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json(
        { ok: false, error: "需要名为 file 的图片字段" },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const image = await storeShowcaseImage(file);

    return jsonOk(image, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[showcase] image upload failed", error instanceof Error ? error.message : "Unknown error");

    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : "图片上传失败" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
}
