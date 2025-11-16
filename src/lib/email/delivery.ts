import { Resend } from "resend";
import { contactSettingsRepo } from "@/handlers/firebase/repo/contactSettingsRepo";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import { AppError } from "@/lib/errors";

export async function resolveContactRecipient(): Promise<string> {
  if (hasFirebaseAdminCredentials()) {
    const settings = await contactSettingsRepo.get().catch(() => null);
    const configured =
      settings?.resendToAddress?.trim() || settings?.email?.trim();
    if (configured) return configured;
  }

  const fallback = process.env.CONTACT_EMAIL_TO?.trim();
  if (fallback) return fallback;

  throw new AppError("Contact recipient email is not configured.", 500);
}

export function createResendClient(): {
  resend: Resend;
  from: string;
} {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new AppError("Email delivery service is not configured.", 500);
  }
  const from =
    process.env.RESEND_FROM?.trim() ||
    "Portfolio Contact <onboarding@resend.dev>";

  return { resend: new Resend(apiKey), from };
}
