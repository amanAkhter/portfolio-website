import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contactFormSchema } from "@/lib/validation/contactFormSchema";
import { MAX_MEDIA_BYTES, presignSchema } from "@/lib/validation/presignSchema";
import { resumeRequestSchema } from "@/lib/validation/resumeRequestSchema";

describe("contactFormSchema", () => {
  it("accepts a valid inquiry payload", () => {
    const parsed = contactFormSchema.safeParse({
      name: "Jane Doe",
      email: "jane@example.com",
      message: "Would love to discuss backend systems engineering roles.",
    });
    assert.equal(parsed.success, true);
  });

  it("rejects short messages and invalid emails", () => {
    const badEmail = contactFormSchema.safeParse({
      name: "Jane",
      email: "not-an-email",
      message: "Hello world message that is long enough",
    });
    assert.equal(badEmail.success, false);

    const shortMessage = contactFormSchema.safeParse({
      name: "Jane",
      email: "jane@example.com",
      message: "hi",
    });
    assert.equal(shortMessage.success, false);
  });
});

describe("resumeRequestSchema", () => {
  it("accepts valid access request and rejects empty name", () => {
    assert.equal(
      resumeRequestSchema.safeParse({
        name: "Recruiter",
        email: "recruiter@company.com",
        reason: "Hiring for Senior Full Stack Engineer",
      }).success,
      true,
    );

    assert.equal(
      resumeRequestSchema.safeParse({
        name: "   ",
        email: "recruiter@company.com",
        reason: "Hiring for Senior Full Stack Engineer",
      }).success,
      false,
    );
  });
});

describe("presignSchema", () => {
  it("allows valid area, MIME type, and file size", () => {
    const res = presignSchema.safeParse({
      area: "projects",
      filename: "architecture.webp",
      contentType: "image/webp",
      contentLength: 1024 * 500,
    });
    assert.equal(res.success, true);
  });

  it("blocks disallowed upload areas, unsafe MIME types, and oversized payloads", () => {
    assert.equal(
      presignSchema.safeParse({
        area: "../etc",
        filename: "passwd",
        contentType: "image/png",
      }).success,
      false,
    );

    assert.equal(
      presignSchema.safeParse({
        area: "hero",
        filename: "xss.svg",
        contentType: "image/svg+xml",
      }).success,
      false,
    );

    assert.equal(
      presignSchema.safeParse({
        area: "music",
        filename: "track.mp3",
        contentType: "audio/mpeg",
        contentLength: MAX_MEDIA_BYTES + 1,
      }).success,
      false,
    );
  });
});
