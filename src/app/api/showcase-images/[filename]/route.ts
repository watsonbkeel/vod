import { readFile } from "node:fs/promises";
import path from "node:path";
import { showcaseImageDirectory } from "@/lib/showcase/image-upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const filenamePattern = /^showcase-\d+-[0-9a-f-]{36}\.(png|jpg|webp)$/;

const mimeTypes = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
} as const;

type ShowcaseImageRouteProps = {
  params: Promise<{ filename: string }>;
};

export async function GET(_request: Request, { params }: ShowcaseImageRouteProps) {
  const { filename } = await params;
  const match = filename.match(filenamePattern);

  if (!match) {
    return new Response("Not Found", { status: 404 });
  }

  try {
    const image = await readFile(path.join(showcaseImageDirectory(), filename));

    return new Response(image, {
      headers: {
        "Content-Type": mimeTypes[match[1] as keyof typeof mimeTypes],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not Found", { status: 404 });
  }
}
