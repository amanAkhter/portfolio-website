/**
 * Endpoint: POST /api/media/presign
 * Description: Generates a Cloudflare R2 presigned URL for direct, secure media file uploads.
 */

import { NextResponse } from "next/server";
import {
  buildMediaKey,
  getPresignedUploadUrl,
  getPublicUrl,
} from "@/handlers/cloudflare/services/r2Service";
import { requireAdminSession } from "@/handlers/firebase/services/adminAuthGuard";
import { handleApiError, ValidationError } from "@/lib/errors";
import { presignSchema } from "@/lib/validation/presignSchema";

// admin-only — uploads go through a presigned URL straight to R2 so they
// never touch the app server's request body limit
export async function POST(request: Request) {
  try {
    await requireAdminSession();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body");
    }

    const parsed = presignSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message);
    }

    const { area, filename, contentType, contentLength } = parsed.data;
    const key = buildMediaKey(area, filename);
    const uploadUrl = await getPresignedUploadUrl(
      key,
      contentType,
      300,
      contentLength,
    );

    return NextResponse.json({ key, uploadUrl, publicUrl: getPublicUrl(key) });
  } catch (error) {
    return handleApiError(error);
  }
}
