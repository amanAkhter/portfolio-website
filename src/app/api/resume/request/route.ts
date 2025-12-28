/**
 * Endpoint: POST /api/resume/request
 * Description: Submits a request for access to the private résumé and sends notification email.
 */

import { NextResponse } from "next/server";
import { resumeRequestsRepo } from "@/handlers/firebase/repo/resumeRequestsRepo";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import {
  createResendClient,
  resolveContactRecipient,
} from "@/lib/email/delivery";
import { AppError, handleApiError, ValidationError } from "@/lib/errors";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { resumeRequestSchema } from "@/lib/validation/resumeRequestSchema";

const RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };

// public — only reachable when the résumé is currently private, since the
// request form itself is only ever rendered in that state. Logs to
// resume_requests/{id} before emailing so a request is never dropped.
export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body");
    }

    const parsed = resumeRequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message);
    }

    // Honeypot: silently accept bot submissions without spending email quota.
    if (parsed.data.website?.trim()) {
      return NextResponse.json({ ok: true });
    }

    const ip = getClientIp(request);
    const rate = checkRateLimit(`resume:${ip}`, RATE_LIMIT);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests sent. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const { name, email, reason } = parsed.data;
    const createdAt = new Date().toISOString();

    if (hasFirebaseAdminCredentials()) {
      await resumeRequestsRepo.create({
        name,
        email,
        reason,
        createdAt,
        status: "new",
      });
    }

    const to = await resolveContactRecipient();
    const { resend, from } = createResendClient();

    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: `Résumé request from ${name}`,
      text: `From: ${name} <${email}>\n\n${reason}`,
    });

    if (error) {
      throw new AppError(error.message, 502);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
