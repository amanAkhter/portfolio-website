// plain config for Cloudflare R2 — the S3 client itself only ever gets
// imported from /handlers/cloudflare/services

export const r2Config = {
  accountId: process.env.R2_ACCOUNT_ID,
  accessKeyId: process.env.R2_ACCESS_KEY_ID,
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  bucketName: process.env.R2_BUCKET_NAME,
  publicUrl: process.env.R2_PUBLIC_URL,
  get endpoint() {
    return `https://${this.accountId}.r2.cloudflarestorage.com`;
  },
};
