import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getUserId } from "@/lib/auth/user";
import { prisma } from "@/lib/db";
import { getLocalMediaPlaybackUrl, getLocalMediaPlayExpiresSeconds, hasLocalMediaPlayback } from "@/lib/media/local-playback";

const playUrlSchema = z.object({
  lessonId: z.string().trim().min(1),
});

function getPlayableLocalUrl(mediaAsset: { relayStatus?: string | null; relayObjectPath?: string | null }) {
  if (mediaAsset.relayStatus !== "ready" || !mediaAsset.relayObjectPath || !hasLocalMediaPlayback()) {
    return null;
  }

  return getLocalMediaPlaybackUrl({
    objectPath: mediaAsset.relayObjectPath,
    expiresIn: getLocalMediaPlayExpiresSeconds(),
  });
}

function getRequiredLocalUrl(mediaAsset: { relayStatus?: string | null; relayObjectPath?: string | null }) {
  const localUrl = getPlayableLocalUrl(mediaAsset);

  if (!localUrl) {
    return null;
  }

  return localUrl;
}

async function findPlayableLesson(lessonId: string, userId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { course: true, mediaAsset: true },
  });

  if (!lesson || lesson.status !== "published" || lesson.course.status !== "published") {
    return { error: jsonError("课时不存在或未上架", 404) };
  }

  const entitlement = await prisma.courseEntitlement.findFirst({
    where: {
      userId,
      courseId: lesson.courseId,
      status: "active",
      startsAt: { lte: new Date() },
      expiresAt: { gt: new Date() },
    },
  });

  if (!entitlement) {
    return { error: jsonError("你还没有该课程的有效观看权限", 403) };
  }

  const mediaAsset = lesson.mediaAsset;

  if (!mediaAsset || mediaAsset.status !== "uploaded") {
    return { error: jsonError("该课时还没有可播放的视频", 404) };
  }

  return { lesson, mediaAsset };
}

export async function POST(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return jsonError("请先登录后再观看课程", 401);
  }

  const { lessonId } = playUrlSchema.parse(await request.json());
  const result = await findPlayableLesson(lessonId, userId);

  if (result.error) {
    return result.error;
  }

  const localUrl = getRequiredLocalUrl(result.mediaAsset);

  if (!localUrl) {
    return jsonError(hasLocalMediaPlayback() ? "本机视频还在处理或尚未发布，请稍后再试" : "本机视频播放服务暂未配置", hasLocalMediaPlayback() ? 404 : 503);
  }

  return jsonOk({
    lessonId: result.lesson.id,
    courseId: result.lesson.courseId,
    assetId: result.mediaAsset.id,
    objectKey: result.mediaAsset.relayObjectPath,
    playUrl: localUrl,
    streamMode: "redirect",
    source: "local",
    expiresIn: getLocalMediaPlayExpiresSeconds(),
  });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const lessonId = url.searchParams.get("lessonId") ?? "";

  if (!lessonId) {
    return jsonOk({ status: "play-url endpoint ready" });
  }

  const userId = await getUserId();

  if (!userId) {
    return jsonError("请先登录后再观看课程", 401);
  }

  const result = await findPlayableLesson(lessonId, userId);

  if (result.error) {
    return result.error;
  }

  const localUrl = getRequiredLocalUrl(result.mediaAsset);

  if (localUrl) {
    return Response.redirect(localUrl);
  }

  return jsonError(hasLocalMediaPlayback() ? "本机视频还在处理或尚未发布，请稍后再试" : "本机视频播放服务暂未配置", hasLocalMediaPlayback() ? 404 : 503);
}
