import "server-only";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2Config } from "@/config/r2Config";

const client = new S3Client({
  region: "auto",
  endpoint: r2Config.endpoint,
  credentials: {
    accessKeyId: r2Config.accessKeyId ?? "",
    secretAccessKey: r2Config.secretAccessKey ?? "",
  },
});

// key naming scheme: {area}/{id}-{filename} keeps uploads grouped and
// collision-safe without needing a lookup table
export function buildMediaKey(area: string, filename: string): string {
  const id = crypto.randomUUID();
  const safeName = filename.replace(/[^a-zA-Z0-9.-]/g, "_");
  return `${area}/${id}-${safeName}`;
}

export function getPublicUrl(key: string): string {
  return `${r2Config.publicUrl}/${key}`;
}

export async function getPresignedUploadUrl(
  key: string,
  contentType: string,
  expiresInSeconds = 300,
  contentLength?: number,
): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: r2Config.bucketName,
    Key: key,
    ContentType: contentType,
    ...(contentLength ? { ContentLength: contentLength } : {}),
  });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

export async function deleteObject(key: string): Promise<void> {
  await client.send(
    new DeleteObjectCommand({ Bucket: r2Config.bucketName, Key: key }),
  );
}
