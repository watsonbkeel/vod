import { revalidatePath } from "next/cache";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { bindUploadedMediaToLesson, MediaBindingError } from "@/lib/admin/media-binding";
import {
  checkCosObject,
  filenameFromObjectKey,
  getCosConfig,
  guessVideoMimeType,
  parseCosObjectUrl,
} from "@/lib/cos/client";
import { prisma } from "@/lib/db";

const cosMediaSchema = z
  .object({
    courseId: z.string().trim().min(1),
    cosUrl: z.string().trim().optional(),
    objectKey: z.string().trim().optional(),
    filename: z.string().trim().optional(),
    sizeBytes: z.coerce.number().int().min(0).optional(),
  })
  .refine((data) => data.cosUrl || data.objectKey, "请输入 COS 地址或选择 COS 视频文件");

function normalizeObject(input: z.infer<typeof cosMediaSchema>) {
  if (input.objectKey) {
    const config = getCosConfig();

    return {
      bucket: config.bucket,
      region: config.region,
      objectKey: input.objectKey,
    };
  }

  const parsed = parseCosObjectUrl(input.cosUrl ?? "");

  return parsed;
}

export async function POST(request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const admin = await getAdminSession();

  if (!admin) {
    return jsonError("请先登录后台", 401);
  }

  const { lessonId } = await params;
  const body = cosMediaSchema.parse(await request.json());
  const object = normalizeObject(body);

  if (!object || !object.objectKey) {
    return jsonError("COS 地址无法识别，请使用腾讯云 COS 对象 URL 或选择文件列表中的视频", 400);
  }

  const checked = await checkCosObject(object);

  if (!checked.ok) {
    return jsonError("COS 视频对象不存在或当前密钥无权访问", checked.statusCode === 404 ? 404 : 502);
  }

  const filename = body.filename || filenameFromObjectKey(object.objectKey);

  const mediaAsset = await prisma.mediaAsset.upsert({
    where: { objectKey: object.objectKey },
    update: {
      bucket: object.bucket,
      region: object.region,
      filename,
      mimeType: guessVideoMimeType(filename),
      sizeBytes: BigInt(body.sizeBytes ?? 0),
      status: "uploaded",
      processingStatus: "uploaded",
      processingError: null,
    },
    create: {
      bucket: object.bucket,
      region: object.region,
      objectKey: object.objectKey,
      filename,
      mimeType: guessVideoMimeType(filename),
      sizeBytes: BigInt(body.sizeBytes ?? 0),
      status: "uploaded",
      processingStatus: "uploaded",
    },
  });

  try {
    const result = await bindUploadedMediaToLesson({
      courseId: body.courseId,
      lessonId,
      mediaAssetId: mediaAsset.id,
    });

    revalidatePath(`/courses/${result.course.slug}`);
    revalidatePath(`/admin/courses/${result.course.id}/edit`);

    return jsonOk({
      lessonId: result.lesson.id,
      mediaAssetId: result.lesson.mediaAssetId,
      filename: result.mediaAsset.filename,
      bucket: object.bucket,
      region: object.region,
      objectKey: object.objectKey,
    });
  } catch (err) {
    if (err instanceof MediaBindingError) {
      return jsonError(err.message, err.status);
    }

    return jsonError("绑定 COS 视频失败", 500);
  }
}
