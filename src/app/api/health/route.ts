/**
 * Endpoint: GET /api/health
 * Description: Lightweight runtime readiness probe reporting service configuration status without exposing secrets.
 */

import { NextResponse } from "next/server";
import { r2Config } from "@/config/r2Config";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";

export async function GET() {
  const configured = {
    firebaseAdmin: hasFirebaseAdminCredentials(),
    resend: Boolean(process.env.RESEND_API_KEY?.trim()),
    r2: Boolean(
      r2Config.accountId && r2Config.accessKeyId && r2Config.bucketName,
    ),
  };

  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      configured,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
