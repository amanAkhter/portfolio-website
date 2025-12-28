/**
 * Endpoint: POST /api/contact
 * Description: Submits contact form inquiries, persists an audit record in Firestore, and forwards notifications via Resend.
 */

import { NextResponse } from "next/server";
import { contactMessagesRepo } from "@/handlers/firebase/repo/contactMessagesRepo";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import {
  createResendClient,
  resolveContactRecipient,
} from "@/lib/email/delivery";
import { AppError, handleApiError, ValidationError } from "@/lib/errors";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { contactFormSchema } from "@/lib/validation/contactFormSchema";

const RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body");
    }

    const parsed = contactFormSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message);
    }

    // Honeypot: silently accept bot submissions without sending mail or storing noise.
    if (parsed.data.website?.trim()) {
      return NextResponse.json({ ok: true });
    }

    const ip = getClientIp(request);
    const rate = checkRateLimit(`contact:${ip}`, RATE_LIMIT);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many messages sent. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const { name, email, message } = parsed.data;
    const createdAt = new Date().toISOString();

    // Persist lead first so a transient email outage never loses a message.
    const saved = hasFirebaseAdminCredentials()
      ? await contactMessagesRepo
          .create({ name, email, message, createdAt, status: "new" })
          .catch(() => null)
      : null;

    const to = await resolveContactRecipient();
    const { resend, from } = createResendClient();

    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: `New portfolio message from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    });

    if (error) {
      if (saved) {
        await contactMessagesRepo
          .updateStatus(saved.id, "email_failed")
          .catch(() => {});
      }
      throw new AppError(error.message, 502);
    }

    if (saved) {
      await contactMessagesRepo
        .updateStatus(saved.id, "emailed")
        .catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
