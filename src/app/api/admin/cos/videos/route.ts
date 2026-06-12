import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { getCosConfig, getCosUploadPrefix, hasCosCredentials, listCosVideoObjects } from "@/lib/cos/client";

const listVideosSchema = z.object({
  prefix: z.string().trim().max(300).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export async function GET(request: Request) {
  const admin = await getAdminSession();

  if (!admin) {
    return jsonError("请先登录后台", 401);
  }

  if (!hasCosCredentials()) {
    return jsonError("COS 存储未配置，无法读取文件列表", 503);
  }

  const url = new URL(request.url);
  const query = listVideosSchema.parse({
    prefix: url.searchParams.get("prefix") ?? undefined,
    search: url.searchParams.get("search") ?? undefined,
    page: url.searchParams.get("page") ?? 1,
    pageSize: url.searchParams.get("pageSize") ?? 20,
  });
  const { bucket, region } = getCosConfig();
  const prefix = query.prefix ?? getCosUploadPrefix();

  try {
    const result = await listCosVideoObjects({
      bucket,
      region,
      prefix,
      search: query.search,
      page: query.page,
      pageSize: query.pageSize,
    });

    return jsonOk({
      bucket,
      region,
      prefix,
      search: query.search ?? "",
      ...result,
    });
  } catch {
    return jsonError("读取 COS 视频列表失败，请检查 Bucket、区域和密钥权限", 502);
  }
}
